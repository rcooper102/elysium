<?php

class Config{

	private $rawData = "";

	public function __construct(){
		self::checkDefaults();			
		$this->rawData = json_decode(file_get_contents("../config.json", FILE_USE_INCLUDE_PATH));	
		foreach($this->rawData as $key => $value){
			define($key,$value);	
		}
	}
	
	private function checkDefaults(){
		if(!file_exists("../robots.txt")){
			copy("../elysium/default/robots.txt","../robots.txt");	
		}
		if(!file_exists("../templates")){
			self::copyDir("../elysium/default/templates","../templates");	
		}
	}
	
	private function copyDir($src,$dst) { 
		$dir = opendir($src); 
		@mkdir($dst); 
		while(false !== ( $file = readdir($dir)) ) { 
			if (( $file != '.' ) && ( $file != '..' )) { 
				if ( is_dir($src . '/' . $file) ) { 
					self::copyDir($src . '/' . $file,$dst . '/' . $file); 
				} 
				else { 
					copy($src . '/' . $file,$dst . '/' . $file); 
				} 
			} 
		} 
		closedir($dir); 
	} 
	
}

?>