<?php
ini_set('display_errors', 0);
error_reporting(0);
ini_set('memory_limit','200M');
require_once("lib/Utils.php");
Utils::import("elysium.lib.Config");
$config = new Config();
Utils::import("elysium.lib.Database");
Database::connect();

if (!file_exists('../images/')) {
	mkdir('../images/', 0777, true);
}

if (!file_exists('../images/cache/')) {
	mkdir('../images/cache/', 0777, true);
}

scaleImageFileToBlob("../".$_GET['target'],$_GET['width'],$_GET['height']);

function scaleImageFileToBlob($file,$max_width,$max_height) {	
	
	$query = "SELECT * FROM media_cache WHERE url = '".$file."' AND width = '".$max_width."' AND height = '".$max_height."' LIMIT 1";
	$result = Database::query($query);
	
	while($row = $result->fetch_array(MYSQLI_BOTH)) {
		$found = true;				
		
		header('Content-Transfer-Encoding: binary');
		header('Expires: A2592000');
		header("Cache-Control: max-age=604800");
		header('Pragma: public');	

		$file = "../images/cache/".$row['id'].".webp";
		$webp = "../images/cache/".$row['id'].".".$row['type'];	

		if(!file_exists($webp)) {
			if($row['type'] == "jpg"){
				$image = imagecreatefromjpeg($file);
			}
			if($row['type'] == "png"){
				$image = imagecreatefrompng($file);
			}
			if($row['type'] == "gif"){
				$image = imagecreatefromgif($file);
			}
			imagewebp($webp);
		}
		header('Content-Type: image/webp');
		readfile($webp);
	}

	if($found != true){
		$source_pic = $file;
	
		list($width, $height, $image_type) = getimagesize($file);
	
		switch ($image_type){
			case 1: $src = imagecreatefromgif($file); break;
			case 2: $src = imagecreatefromjpeg($file);  break;
			case 3: $src = imagecreatefrompng($file); break;
			default: return '';  break;
		}
	
		$x_ratio = $max_width / $width;
		$y_ratio = $max_height / $height;
	
		if( ($width <= $max_width) && ($height <= $max_height) ){
			$tn_width = $width;
			$tn_height = $height;
		}else if (($x_ratio * $height) < $max_height){
			$tn_height = ceil($x_ratio * $height);
			$tn_width = $max_width;
		}else{
			$tn_width = ceil($y_ratio * $width);
			$tn_height = $max_height;
		}
	
		$tmp = imagecreatetruecolor($tn_width,$tn_height);	

		if(($image_type == 1) OR ($image_type==3)){
			imagealphablending($tmp, false);
			imagesavealpha($tmp,true);
			$transparent = imagecolorallocatealpha($tmp, 255, 255, 255, 127);
			imagefilledrectangle($tmp, 0, 0, $tn_width, $tn_height, $transparent);
		}
		
		imagecopyresampled($tmp,$src,0,0,0,0,$tn_width, $tn_height,$width,$height);
	
		switch ($image_type){
			case 1: $fileType="gif"; break;
			case 2: $fileType="jpg";  break;
			case 3: $fileType="png"; break; 
			default: break;
		}
	
		$query = "INSERT INTO media_cache (url,width,height,type) VALUES ('".$file."','".$max_width."','".$max_height."','".$fileType."')";
		Database::query($query);		
		
		$fileLoc = "../images/cache/";
		$fileId = Database::insertId();
		
		switch ($image_type){
			case 1: imagegif($tmp,$fileLoc.$fileId.".gif"); header('Content-Type: image/gif');	 break;
			case 2: imagejpeg($tmp, $fileLoc.$fileId.".jpg", 60); header('Content-Type: image/jpeg');	  break;
			case 3: imagepng($tmp, $fileLoc.$fileId.".png", 4); header('Content-Type: image/png');	 break; 
			default: echo ''; break;
		}
				
	
		readfile("../images/cache/".$fileId.".".$fileType);	
		imagedestroy($tmp);
	}
}

?>
