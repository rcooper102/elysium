<?php
	ini_set('display_errors', 0);
	error_reporting(0);
	ob_start("ob_gzhandler");	
	session_start();
	require_once("lib/Utils.php");
	Utils::import("elysium.lib.Config");
	Utils::import("elysium.lib.Database");
	Utils::import("elysium.version.Version");
	
	if(!file_exists("../config.json")){
		Utils::import("elysium.lib.Installer");
		new Installer();		
		exit;
	}	
	
	$config = new Config();
	Database::connect();
	Version::check();
	
	Utils::import("elysium.lib.Core");
	
	new Core();
?>
