<?php
/**
JSON API Tool

Designed as a simple way to set up an API the returns data in the format of JSON.

Usage:

	//Import the class file
	require_once("ca/terminalvelocity/JAPI.php");
	
	//import or define any classes for JAPI to use
	class test{
	
		public function test(){}
		
		//Define any functions you wish to be exposed externally as public functions with a single $params paremeter
		public function runTest($params){
			//check to see if all the required params are stored in the $params array. List them by name. In this case there is a param named "test" being expected
			if(JAPI::requiredParams(array("test"))){
				//perform any desired commands and return an associative array containing any data you wish to return
				return array("success"=>true,"test"=>$params['test']);
			}			
		}		
	}
	
	
	//Create a JAPI Object passing an array that lists all the classes to be exposed
	$japi = new JAPI(array("test"));
	
	
	//You can then just make api calls to this php file by passing the method to be called and any params via the GET or POST array. Params are automatically taken from whichever array the "method" variable is defined within.
	
	For example:
	
	mydomain.com/api.php?method=test.runTest&test=hello
	
	would return the following JSON data
	
	{
		method:"test.runTest",
		data:{
			success:true,
			test:"hello"	
		}			
	}
	

Error Reporting:

	Call the static error method to add errors to the error array
	
	JAPI::error("An error has occured");



**/

class JAPI{
	
	private static $errors = array();
	private static $params;
	private static $classes = array();
	public static $header = true;
	private static $config = array();
		
	public function __construct($classes,$config=array()){
		self::$config = $config;
		foreach($classes as $key => $value){
			self::$classes[$value] = true;
		}		
		
		$type = explode(";",$_SERVER["CONTENT_TYPE"]);
		if($type[0] == "application/json"){				
			self::$params = json_decode(file_get_contents('php://input'), true);		
		}else if(isset($_GET['method'])){
			self::$params = $_GET;	
		}else if(isset($_POST['method'])){
			self::$params = $_POST;
		}
		
		if(isset(self::$params)){

			if($type[0] != "application/json"){	
				foreach(self::$params as $key => $value){
					self::$params[$key] = self::cleanData($value);						
				}
			}
			
			$method = explode(".",self::$params['method']);		
			
			if(method_exists($method[0],$method[1])){
				if(self::$classes[$method[0]]){
					$object = new $method[0]();
					$return = $object->{$method[1]}(self::$params);
				}else{
					self::error("Permission Denied: ".$method[0]);
				}
			}else{
				self::error($method[0].".".$method[1]."() does not exist.");	
			}		
		}		
		
		$data = array();		
		if(isset($return)){
			$data['data'] = $return;
		}
		if(sizeof(self::$errors) > 0){
			$data['errors'] = self::$errors;	
		}
		if(sizeof(self::$config) > 0){
			$data['config'] = self::$config;	
		}
		$data['user'] = array(
			"time"=>time(),
			"ip"=>$_SERVER['REMOTE_ADDR'],
			"agent"=>$_SERVER['HTTP_USER_AGENT']
		);
		if(isset(self::$params['showParams'])){
			$data['params'] = self::$params;
		}
	
		if(self::$header == true){
			header('Content-type: application/json');
		}
		$data = json_encode($data);
		echo $data;
		
	}
	
	public static function error($text){
		array_push(self::$errors,$text);		
	}
	
	public static function requiredParams($target){		
		for($i = 0;$i<sizeof($target);$i++){			
			if(!isset(self::$params[$target[$i]])){
				self::error("Missing parameter: ".$target[$i]);
				return false;
			}
		}
		return true;		
	}
	
	public static function cleanData($string){
		$string = str_replace(
			array("\xe2\x80\x98", "\xe2\x80\x99", "\xe2\x80\x9c", "\xe2\x80\x9d", "\xe2\x80\x93", "\xe2\x80\x94", "\xe2\x80\xa6"),
			array("'", "'", '"', '"', '-', '--', '...'),
			$string);		
		$string = str_replace(
			array(chr(145), chr(146), chr(147), chr(148), chr(150), chr(151), chr(133)),
			array("'", "'", '"', '"', '-', '--', '...'),
			$string);	
		return Database::encode($string);
	}
}

/** If Magic Quotes are Enabled, turn them off or the cleanData function will lead to double escaped quotes **/
if (get_magic_quotes_gpc()) {
    $process = array(&$_GET, &$_POST, &$_COOKIE, &$_REQUEST);
    while (list($key, $val) = each($process)) {
        foreach ($val as $k => $v) {
            unset($process[$key][$k]);
            if (is_array($v)) {
                $process[$key][stripslashes($k)] = $v;
                $process[] = &$process[$key][stripslashes($k)];
            } else {
                $process[$key][stripslashes($k)] = stripslashes($v);
            }
        }
    }
    unset($process);
}


?>