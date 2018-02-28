<?php

final class Database{

	private static $database;
	private static $user;
	private static $password;
	private static $host;
	private static $queries = 0;
	public static $errors = array();
	
	public static function connect(){	
		self::$database = DB_NAME;
		self::$user = DB_USER;
		self::$host = DB_HOST;
		self::$password = DB_PASSWORD;
		
		mysql_connect(self::$host,self::$user,self::$password) or die(mysql_error());
		mysql_select_db(self::$database) or die(mysql_error());		
	}
	
	public static function query($query){
		$result = mysql_query($query) or die(self::throwError($query,mysql_error()));	
		self::$queries ++;
		return $result;
	}
	
	public function getQueries(){
		return self::$queries;
	}
	
	private static function throwError($query,$error){		
		echo("Error: ".$error."<br />Query: ".$query);
	}
	
	public static function encode($string){
		return mysql_real_escape_string($string);
	}
	
	public static function compileArray($result){
		$data = array();		
		while ($row = mysql_fetch_array($result)){
			array_push($data,$row);
		}		
		return $data;	
	}
}



?>