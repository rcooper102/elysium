<?php

$query = '
	ALTER TABLE pages ADD sequence INT(5) DEFAULT 1;
';
	
Database::query($query);
	
?>