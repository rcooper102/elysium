<?php
	ini_set('memory_limit', '150M' );
	
	session_start();
	ob_start("ob_gzhandler");
	require_once("lib/Utils.php");
	Utils::import("elysium.lib.Errors");
	
	Utils::import("elysium.lib.Config");
	$config = new Config();
	
	Utils::import("elysium.lib.Database");
	Database::connect();
	
	Utils::import("elysium.version.Version");
	Version::check();
	
	Utils::import("elysium.lib.Core");
	Utils::import("elysium.lib.JAPI");
	
	Utils::import("elysium.api.User");
	Utils::import("elysium.api.Application");
	Utils::import("elysium.api.System");

	$user = new User();
	$config = array(
		"loggedIn"=>$user->isLoggedIn(array())
	);
	
	new JAPI(array("User","Application","System"),$config);
	

?>