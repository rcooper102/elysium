<?php

$query = '
	ALTER TABLE pages_history ADD auto INT(1) DEFAULT "1";
';
	
Database::query($query);
	
?>