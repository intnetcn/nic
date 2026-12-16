<?php
/**
 * 小清新网址导航 · 留言板后端
 * 环境：PHP 5.6 及以上，文本数据库（TSV 纯文本，一行一条留言），不需要 MySQL
 * 部署：与 index.html 放在同一目录（feedback/），确认 data/ 目录可写（755 或 777）
 *
 * 数据文件（可用记事本 / Notepad++ / Excel 直接打开查看和编辑）：
 *   data/messages.php   第一行是 <?php exit; ?> 保护头，之后一行一条留言，
 *                       字段用 Tab 分隔：id  时间戳  昵称  邮箱  内容  IP
 *   data/rate.php       提交频率记录：IP  时间戳
 *
 * 接口：
 *   GET  api.php?action=cap                 取验证码题目 + 签名
 *   GET  api.php?action=list&p=1            读取留言（分页）
 *   POST api.php                            提交留言（action=post）
 *   GET  api.php?action=export              导出全部留言为 txt
 *   GET  api.php?action=del&id=1&key=…      删除某条（需在下面填 admin_key）
 */

date_default_timezone_set('Asia/Shanghai');

/* ============================ 配置区 ============================ */
$CFG = array(
    'data_dir'  => dirname(__FILE__) . '/data',
    'store'     => 'messages.php',      // 留言文本数据库
    'rate'      => 'rate.php',          // 提交频率记录
    'secret'    => 'xqxwzdh-feedback-2026-a7F3c9',   // 验证码签名密钥，建议改成自己的随机串
    'admin_key' => '',                  // 填一段随机字串即可开启删除接口；留空 = 关闭删除
    'per_page'  => 20,                  // 每页条数
    'max_store' => 2000,                // 最多保留条数，超出后丢最旧的
    'interval'  => 20,                  // 同一 IP 两次提交的最小间隔（秒）
    'name_max'  => 20,
    'mail_max'  => 60,
    'text_min'  => 2,
    'text_max'  => 500,
    'cap_ttl'   => 1800                 // 验证码有效期（秒）
);
/* ================================================================ */

/* ---------------- 基础工具 ---------------- */

function fb_json($data)
{
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fb_fail($msg)
{
    fb_json(array('ok' => false, 'msg' => $msg));
}

function fb_ensure_dir($dir)
{
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return is_dir($dir) && is_writable($dir);
}

/* 数据文件首行带 <?php exit; ?> 保护头：即使被直接访问也只会输出空白 */
function fb_head()
{
    return '<?php exit; ?>';
}

/* 字段转义：Tab / 换行 / 反斜杠，保证一条留言永远只占一行 */
function fb_fld_encode($s)
{
    $s = str_replace('\\', '\\\\', (string) $s);
    $s = str_replace("\t", '\\t', $s);
    $s = str_replace(array("\r\n", "\r", "\n"), '\\n', $s);
    return $s;
}

function fb_fld_decode($s)
{
    $s = str_replace(array('\\\\', '\\n', '\\t'), array("\x01", "\n", "\t"), (string) $s);
    return str_replace("\x01", '\\', $s);
}

/* ---------------- 文本数据库读写 ---------------- */

/* 读留言：一行一条，Tab 分隔 */
function fb_read_store($path)
{
    $rows = array();
    if (!is_file($path)) {
        return $rows;
    }
    $fp = @fopen($path, 'r');
    if (!$fp) {
        return $rows;
    }
    if (flock($fp, LOCK_SH)) {
        while (($line = fgets($fp)) !== false) {
            $line = rtrim($line, "\r\n");
            if ($line === '' || strncmp($line, '<?php', 5) === 0) {
                continue;
            }
            $c = explode("\t", $line);
            if (count($c) < 5) {
                continue;
            }
            $rows[] = array(
                'id'   => (int) $c[0],
                'time' => (int) $c[1],
                'name' => fb_fld_decode($c[2]),
                'mail' => fb_fld_decode($c[3]),
                'text' => fb_fld_decode($c[4]),
                'ip'   => isset($c[5]) ? $c[5] : ''
            );
        }
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $rows;
}

/* 写留言：整体重写，先加独占锁 */
function fb_write_store($path, $rows)
{
    $out = fb_head() . "\n";
    foreach ($rows as $r) {
        $out .= (int) $r['id'] . "\t"
             . (int) $r['time'] . "\t"
             . fb_fld_encode($r['name']) . "\t"
             . fb_fld_encode($r['mail']) . "\t"
             . fb_fld_encode($r['text']) . "\t"
             . (isset($r['ip']) ? $r['ip'] : '') . "\n";
    }
    return fb_put($path, $out);
}

/* 读频率表：一行一条，IP Tab 时间戳 */
function fb_read_rate($path)
{
    $map = array();
    if (!is_file($path)) {
        return $map;
    }
    $fp = @fopen($path, 'r');
    if (!$fp) {
        return $map;
    }
    if (flock($fp, LOCK_SH)) {
        while (($line = fgets($fp)) !== false) {
            $line = rtrim($line, "\r\n");
            if ($line === '' || strncmp($line, '<?php', 5) === 0) {
                continue;
            }
            $c = explode("\t", $line);
            if (count($c) < 2) {
                continue;
            }
            $map[$c[0]] = (int) $c[1];
        }
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $map;
}

function fb_write_rate($path, $map)
{
    $out = fb_head() . "\n";
    foreach ($map as $ip => $ts) {
        $out .= $ip . "\t" . (int) $ts . "\n";
    }
    return fb_put($path, $out);
}

/* 落盘 */
function fb_put($path, $content)
{
    $fp = @fopen($path, 'c');
    if (!$fp) {
        return false;
    }
    $ok = false;
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        $ok = (fwrite($fp, $content) !== false);
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    return $ok;
}

/* ---------------- 文本工具 ---------------- */

function fb_strlen($s)
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($s, 'UTF-8');
    }
    return preg_match_all('/./u', $s, $m) ? count($m[0]) : strlen($s);
}

function fb_trim($s)
{
    $s = (string) $s;
    $s = str_replace(array("\r\n", "\r", "\0"), array("\n", "\n", ''), $s);
    return trim($s);
}

function fb_is_utf8($s)
{
    if ($s === '') {
        return true;
    }
    return (bool) preg_match('//u', $s);
}

function fb_client_ip()
{
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
    return $ip !== '' ? $ip : '0.0.0.0';
}

function fb_cmp_time($x, $y)
{
    $a = isset($x['time']) ? (int) $x['time'] : 0;
    $b = isset($y['time']) ? (int) $y['time'] : 0;
    if ($a === $b) {
        return 0;
    }
    return ($a > $b) ? -1 : 1;
}

/* ---------------- 验证码（算术题 + HMAC 签名，不依赖 session） ---------------- */

function fb_cap_make($secret)
{
    $a = mt_rand(2, 9);
    $b = mt_rand(2, 9);
    $ans = $a + $b;
    $t = time();
    return array(
        'ok'  => true,
        'q'   => $a . ' + ' . $b . ' =',
        'sig' => hash_hmac('sha256', $ans . '|' . $t, $secret),
        't'   => $t
    );
}

function fb_cap_check($ans, $sig, $t, $secret, $ttl)
{
    $ans = fb_trim($ans);
    if (!preg_match('/^[0-9]{1,3}$/', $ans)) {
        return false;
    }
    $t = (int) $t;
    if ($t <= 0 || abs(time() - $t) > $ttl) {
        return false;
    }
    $sig = (string) $sig;
    if ($sig === '' || strlen($sig) !== 64) {
        return false;
    }
    return hash_hmac('sha256', $ans . '|' . $t, $secret) === $sig;
}

/* ---------------- 初始化 ---------------- */

$dataDir = $CFG['data_dir'];
$storePath = $dataDir . '/' . $CFG['store'];
$ratePath = $dataDir . '/' . $CFG['rate'];

$act = isset($_REQUEST['action']) ? (string) $_REQUEST['action'] : '';

/* ---------------- 取验证码 ---------------- */

if ($act === 'cap') {
    fb_json(fb_cap_make($CFG['secret']));
}

if (!fb_ensure_dir($dataDir)) {
    fb_fail('data 目录不存在或不可写，请把 feedback/data 设为 755（或 777）');
}

/* ---------------- 列表 ---------------- */

if ($act === 'list') {
    $items = fb_read_store($storePath);
    usort($items, 'fb_cmp_time');
    $total = count($items);
    $per = (int) $CFG['per_page'];
    if ($per < 1) {
        $per = 20;
    }
    $pages = (int) ceil($total / $per);
    if ($pages < 1) {
        $pages = 1;
    }
    $p = isset($_GET['p']) ? (int) $_GET['p'] : 1;
    if ($p < 1) {
        $p = 1;
    }
    if ($p > $pages) {
        $p = $pages;
    }
    $slice = array_slice($items, ($p - 1) * $per, $per);
    $out = array();
    foreach ($slice as $it) {
        $out[] = array(
            'id'       => isset($it['id']) ? (int) $it['id'] : 0,
            'name'     => isset($it['name']) ? $it['name'] : '访客',
            'text'     => isset($it['text']) ? $it['text'] : '',
            'time'     => isset($it['time']) ? (int) $it['time'] : 0,
            'timeText' => isset($it['time']) ? date('Y-m-d H:i', (int) $it['time']) : ''
        );
    }
    fb_json(array(
        'ok'    => true,
        'total' => $total,
        'page'  => $p,
        'pages' => $pages,
        'items' => $out
    ));
}

/* ---------------- 导出 ---------------- */

if ($act === 'export') {
    $items = fb_read_store($storePath);
    usort($items, 'fb_cmp_time');
    $lines = array();
    $lines[] = '小清新网址导航 · 留言板导出';
    $lines[] = '导出时间：' . date('Y-m-d H:i:s');
    $lines[] = '共 ' . count($items) . ' 条';
    $lines[] = '------------------------------------------------------------';
    foreach ($items as $it) {
        $t = isset($it['time']) ? date('Y-m-d H:i', (int) $it['time']) : '';
        $n = isset($it['name']) ? $it['name'] : '访客';
        $m = (isset($it['mail']) && $it['mail'] !== '') ? '（' . $it['mail'] . '）' : '';
        $txt = isset($it['text']) ? str_replace("\n", "\n        ", $it['text']) : '';
        $lines[] = '#' . (isset($it['id']) ? $it['id'] : '') . '  ' . $t . '  ' . $n . $m;
        $lines[] = '        ' . $txt;
        $lines[] = '';
    }
    if (!headers_sent()) {
        header('Content-Type: text/plain; charset=utf-8');
        header('Content-Disposition: attachment; filename="liuyan-' . date('Ymd-His') . '.txt"');
        header('Cache-Control: no-store');
    }
    echo implode("\r\n", $lines);
    exit;
}

/* ---------------- 删除（站长用，需 admin_key） ---------------- */

if ($act === 'del') {
    if ($CFG['admin_key'] === '') {
        fb_fail('删除接口未开启（在 api.php 里填 admin_key）');
    }
    $key = isset($_GET['key']) ? (string) $_GET['key'] : '';
    if ($key !== $CFG['admin_key']) {
        fb_fail('无权限');
    }
    $id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
    if ($id <= 0) {
        fb_fail('缺少 id');
    }
    $items = fb_read_store($storePath);
    $keep = array();
    $hit = 0;
    foreach ($items as $it) {
        if (isset($it['id']) && (int) $it['id'] === $id) {
            $hit++;
            continue;
        }
        $keep[] = $it;
    }
    if ($hit === 0) {
        fb_fail('没有这条留言');
    }
    if (!fb_write_store($storePath, $keep)) {
        fb_fail('写入失败，检查 data 目录权限');
    }
    fb_json(array('ok' => true, 'msg' => '已删除', 'deleted' => $hit));
}

/* ---------------- 提交 ---------------- */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fb_fail('请用表单提交');
}

$name = isset($_POST['name']) ? fb_trim($_POST['name']) : '';
$mail = isset($_POST['mail']) ? fb_trim($_POST['mail']) : '';
$text = isset($_POST['text']) ? fb_trim($_POST['text']) : '';
$code = isset($_POST['code']) ? fb_trim($_POST['code']) : '';
$sig  = isset($_POST['sig']) ? (string) $_POST['sig'] : '';
$capT = isset($_POST['t']) ? (int) $_POST['t'] : 0;

/* 蜜罐：正常用户看不到这一栏，被填了就是机器人 */
if (isset($_POST['hp']) && fb_trim($_POST['hp']) !== '') {
    fb_fail('提交失败，请刷新页面重试');
}

if (!fb_is_utf8($name) || !fb_is_utf8($text) || !fb_is_utf8($mail)) {
    fb_fail('内容编码不对，请用正常中文再试');
}

if ($name === '') {
    $name = '访客';
}
if (fb_strlen($name) > (int) $CFG['name_max']) {
    fb_fail('昵称最多 ' . $CFG['name_max'] . ' 个字');
}
if ($mail !== '') {
    if (fb_strlen($mail) > (int) $CFG['mail_max']) {
        fb_fail('邮箱太长');
    }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
        fb_fail('邮箱格式不对');
    }
}
if (fb_strlen($text) < (int) $CFG['text_min']) {
    fb_fail('留言内容太短');
}
if (fb_strlen($text) > (int) $CFG['text_max']) {
    fb_fail('留言最多 ' . $CFG['text_max'] . ' 个字');
}
if (preg_match_all('#https?://#i', $text, $mm) > 3) {
    fb_fail('链接太多，先发一段文字说明吧');
}
if (!fb_cap_check($code, $sig, $capT, $CFG['secret'], (int) $CFG['cap_ttl'])) {
    fb_fail('验证码不对，或题目已过期，点「换一题」再试');
}

/* 频率限制 */
$ip = fb_client_ip();
$now = time();
$rates = fb_read_rate($ratePath);
if (isset($rates[$ip]) && $now - (int) $rates[$ip] < (int) $CFG['interval']) {
    $left = (int) $CFG['interval'] - ($now - (int) $rates[$ip]);
    fb_fail('发得有点快，' . $left . ' 秒后再试');
}

/* 写入 */
$items = fb_read_store($storePath);
$maxId = 0;
foreach ($items as $it) {
    if (isset($it['id']) && (int) $it['id'] > $maxId) {
        $maxId = (int) $it['id'];
    }
}
$item = array(
    'id'   => $maxId + 1,
    'time' => $now,
    'name' => $name,
    'mail' => $mail,
    'text' => $text,
    'ip'   => $ip
);
$items[] = $item;
if (count($items) > (int) $CFG['max_store']) {
    $items = array_slice($items, -1 * (int) $CFG['max_store']);
}
if (!fb_write_store($storePath, $items)) {
    fb_fail('保存失败：data 目录不可写，请联系站长');
}

/* 记录频率（顺手清理 1 小时前的旧记录） */
$keep = array();
foreach ($rates as $k => $v) {
    if ($now - (int) $v < 3600) {
        $keep[$k] = (int) $v;
    }
}
$keep[$ip] = $now;
fb_write_rate($ratePath, $keep);

fb_json(array(
    'ok'   => true,
    'msg'  => '留言已收到，谢谢',
    'item' => array(
        'id'       => $item['id'],
        'name'     => $item['name'],
        'text'     => $item['text'],
        'time'     => $item['time'],
        'timeText' => date('Y-m-d H:i', $item['time'])
    )
));
