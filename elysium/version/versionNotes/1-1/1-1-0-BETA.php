<?php

$query = '
	ALTER TABLE pages ADD parent INT(6) DEFAULT 0;
';
	
Database::query($query);
	
?>