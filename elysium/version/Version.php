<?php


final class Version{

	private static $version_id;

	public static function check(){		
		self::$version_id = self::getDatabaseVersion();			
		$prev = "0.0.0";		
		$prev = self::blockVersion("0.1",8,"ALPHA",$prev);
		$prev = self::blockVersion("0.2",2,"ALPHA",$prev);
		$prev = self::blockVersion("1.0",0,"BETA",$prev);
		$prev = self::blockVersion("1.1",7,"BETA",$prev);
		$prev = self::blockVersion("1.2",0,"",$prev);
	}
	
	public static function getVersion(){		
		return self::$version_id;
	}
	
	private static function getDatabaseVersion(){			
		if(self::checkForTable('config')) {	
			$result = Database::compileArray(Database::query('SELECT * FROM config WHERE setting="version"'));			
			return $result[0]['value'];			
		}else{
			$query = "
			CREATE TABLE config(
								 
				id INT NOT NULL AUTO_INCREMENT, 
				PRIMARY KEY(id),
				
				setting VARCHAR(80), 
				value LONGTEXT		
			)";		
			Database::query($query);
			Database::query("INSERT INTO config (setting,value) VALUES ('version','0.0.0')");			
			return "0.0.0";
		}
	}
	
	private static function setVersion($target){		
		Database::query("UPDATE config SET value='".$target."' WHERE setting='version'");
		return $target;
	}	
	
	private static function checkForTable($tablename, $db = false) {
	
		$result = Database::query("
			SELECT EXISTS(
			       SELECT * FROM information_schema.tables 
			       WHERE table_name = '$tablename'
			);
		");
	
		return $result->fetch_array(MYSQLI_BOTH)[0];	
	}
	
	private static function upgradeVersion($current,$previous,$target,$folder){		
		if($current == $previous){
			$tar = str_replace(".","-",$target);
			$tar = str_replace(" ","-",$tar);
			$folder = str_replace(".","-",$folder);			
			Utils::import("elysium.version.versionNotes.".$folder.".".$tar);				
			self::$version_id = self::setVersion($target);
		}		
		return $target;
	}
	
	private static function blockVersion($version,$revision,$quality,$seed){
			
			if($quality !== "") {
				$quality = " ".$quality;
			}

			for($i = -1;$i < $revision;$i++){
				$seed = self::upgradeVersion(self::$version_id,$seed,$version.".".($i+1).$quality,$version);				
			}
		
		
		
		
		return $seed;
	}
}


?>