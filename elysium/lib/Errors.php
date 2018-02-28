<?php
		$rawData = json_decode(file_get_contents("data/errors.json", FILE_USE_INCLUDE_PATH));	
		foreach($rawData as $key => $value){
			define("E_".$key,$value);	
		}
?>