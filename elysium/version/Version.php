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
	}
	
	public static function getVersion(){		
		return self::$version_id;
	}
	
	private static function getDatabaseVersion(){			
		if(self::checkForTable('config')) {	
			$result = Database::query('SELECT * FROM config WHERE setting="version"');			
			while ($row = mysql_fetch_array($result)){
				$version = $row['value'];
			}			
			return $version;			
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
		if(!$db) {
			$res = Database::query("SELECT DATABASE()");
			$db = mysql_result($res, 0);
		}	
		$res = Database::query("
			SELECT COUNT(*) AS count 
			FROM information_schema.tables 
			WHERE table_schema = '$db' 
			AND table_name = '$tablename'
		");	
		return mysql_result($res, 0) == 1;	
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
			
			for($i = -1;$i < $revision;$i++){
				$seed = self::upgradeVersion(self::$version_id,$seed,$version.".".($i+1)." ".$quality,$version);				
			}
		
		
		
		
		return $seed;
	}
}


?>