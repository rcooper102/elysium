<?php

final class Database{

	private static $database;
	private static $user;
	private static $password;
	private static $host;
	private static $queries = 0;
	public static $connection;
	public static $errors = array();
	
	public static function connect(){	
		self::$database = DB_NAME;
		self::$user = DB_USER;
		self::$host = DB_HOST;
		self::$password = DB_PASSWORD;
		
		self::$connection = mysqli_connect(self::$host,self::$user,self::$password) or die(mysqli_error(self::$connection));
		mysqli_select_db(self::$connection, self::$database) or die(mysqli_error(self::$connection));	

		return self::$connection;	
	}

	public static function getName() {
		return self::$database;
	}
	
	public static function query($query){
		$result = mysqli_query(self::$connection, $query) or die(self::throwError($query,mysqli_error(self::$connection)));	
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
		return mysqli_real_escape_string(self::$connection, $string);
	}
	
	public static function compileArray($result){
		$data = array();		
		while($row = $result->fetch_array(MYSQLI_BOTH)) {
			array_push($data,$row);
		}		
		return $data;	
	}

	public static function insertId() {
		return  mysqli_insert_id(self::$connection);
	}
}



?>