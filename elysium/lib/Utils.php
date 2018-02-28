<?php

class Utils{

	public static function import ($target){
		$target = str_replace(".","/",$target);	
		require_once("../".$target.".php");	
	}	
	
	public static function getUrl(){
		return explode("/",str_replace(str_replace("elysium/index.php","",$_SERVER['PHP_SELF']),"",$_SERVER['REQUEST_URI']));		
	}
	
}


?>