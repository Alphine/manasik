<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli') exit;
function requireValid($ok,$message='Ditolak'){if(!$ok) throw new RuntimeException($message);}
$db=new PDO(getenv('CMS_DSN'),getenv('CMS_USER'),getenv('CMS_PASS'),[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
function query($sql,...$args){global $db;$q=$db->prepare($sql);$q->execute($args);return $q;}
$user=posix_getpwuid(posix_geteuid())['name'];
$role=query('SELECT duty FROM staff WHERE login=?',$user)->fetchColumn();
requireValid($role);
$action=$argv[1]??'list';$id=$argv[2]??'';
function validateItem($d){
 foreach(['id','source','context','latin','meaning','reference','grade','audioLicense','audio'] as $key) requireValid(is_string($d[$key]??null)&&trim($d[$key])!=='',$key);
 requireValid(preg_match('/^D-(0[1-9]|1[0-9]|20)$/D',$d['id'])&&in_array($d['grade'],['Shahih','Hasan','Al-Qur’an','Atsar'],true));
 requireValid(preg_match('/^[a-z0-9_-]+[.](m4a|mp3)$/D',$d['audio']));
 $c=query('SELECT * FROM corpus WHERE source_id=?',$d['source'])->fetch();
 requireValid($c&&trim($c['license'])&&trim($c['arabic'])&&hash_equals($c['digest'],hash('sha256',$c['arabic'])),'Korpus tidak cocok');
 requireValid(($d['digest']??null)===$c['digest'],'Versi korpus berubah');
 $d['arabic']=$c['arabic'];$d['license']=$c['license'];return $d;
}
$db->beginTransaction();
switch($action){
 case 'list':echo json_encode(query('SELECT * FROM revision ORDER BY id DESC')->fetchAll(),JSON_UNESCAPED_UNICODE);exit;
 case 'draft':
 requireValid($role==='editor');
 $d=validateItem(json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR));
 query('INSERT INTO revision(item,body,author) VALUES(?,?,?)',$d['id'],json_encode($d),$user);$id=$db->lastInsertId();break;
 case 'approve':
 requireValid(in_array($role,['hadith','fiqh'])&&($argv[3]??'')==='checked-against-book');
 $r=query("SELECT * FROM revision WHERE id=? AND state='DRAFT' FOR UPDATE",$id)->fetch();
 requireValid($r&&$r['author']!==$user);validateItem(json_decode($r['body'],true));
 query('INSERT INTO vote(rev,reviewer,duty) VALUES(?,?,?)',$id,$user,$role);
 if((int)query('SELECT COUNT(*) FROM vote WHERE rev=?',$id)->fetchColumn()===2) query("UPDATE revision SET state='VERIFIED' WHERE id=?",$id);break;
 case 'retire':requireValid(in_array($role,['publisher','fiqh','hadith']));query("UPDATE revision SET state='RETIRED' WHERE id=?",$id);break;
 case 'export':
 requireValid($role==='publisher'&&preg_match('/^[0-9]+[.][0-9]+[.][0-9]+$/D',$id));
 $items=[];
 foreach(query("SELECT * FROM revision WHERE id IN(SELECT MAX(id) FROM revision GROUP BY item) FOR UPDATE") as $r){
 if($r['state']==='RETIRED')continue;
 requireValid($r['state']==='VERIFIED','Masih draf');
 $d=validateItem(json_decode($r['body'],true));
 $reviews=query('SELECT display_name,duty,created FROM staff JOIN vote USING(duty) WHERE login=reviewer AND rev=?',$r['id'])->fetchAll();
 requireValid(count($reviews)===2);
 $d['reviews']=$reviews;$d['status']='VERIFIED';$items[$r['item']]=$d;
 }
 requireValid(count($items)>0);$json=json_encode(['version'=>$id,'items'=>$items],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);break;
 default:throw new RuntimeException('Perintah tidak dikenal');
}
query('INSERT INTO audit(actor,action_name,detail) VALUES(?,?,?)',$user,$action,$id);$db->commit();echo $json??$id;
