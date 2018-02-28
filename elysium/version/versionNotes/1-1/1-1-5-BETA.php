<?php

$query = '
	ALTER TABLE pages_history ADD username VARCHAR(20) DEFAULT "";
';
	
Database::query($query);
	
?>