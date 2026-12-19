<?php
declare(strict_types=1);
header('Cache-Control: no-store');
function stopRequest($code){http_response_code($code);exit;}
if($_SERVER['REQUEST_METHOD']!=='POST')stopRequest(405);
if(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]!=='application/json')stopRequest(415);
$raw=file_get_contents('php://input',false,null,0,2049);
if(strlen($raw)>2048)stopRequest(413);
$d=json_decode($raw,true);
if(!is_array($d)||!empty($d['website']))stopRequest(400);
foreach(['contentId'=>64,'packVersion'=>30,'message'=>1000] as $k=>$limit){
 if(!is_string($d[$k]??null)||trim($d[$k])===''||mb_strlen($d[$k])>$limit||strip_tags($d[$k])!==$d[$k])stopRequest(400);
}
$secret=getenv('RATE_SECRET');$directory=getenv('RATE_DIR');
if(strlen((string)$secret)<32||!is_dir($directory))stopRequest(503);
$f=fopen($directory.'/'.hash_hmac('sha256',$_SERVER['REMOTE_ADDR'],$secret),'c+');
if(!$f||!flock($f,LOCK_EX))stopRequest(503);
$times=array_filter(json_decode(stream_get_contents($f),true)?:[],fn($t)=>$t>time()-3600);
if(count($times)>=5)stopRequest(429);
$times[]=time();rewind($f);ftruncate($f,0);if(!fwrite($f,json_encode(array_values($times))))stopRequest(503);fclose($f);
$db=new PDO(getenv('REPORT_DSN'),getenv('REPORT_USER'),getenv('REPORT_PASS'));
$db->prepare('INSERT INTO feedback(item,version,message) VALUES(?,?,?)')->execute([$d['contentId'],$d['packVersion'],$d['message']]);
stopRequest(201);
