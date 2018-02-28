<?php

$query = '
	ALTER TABLE applications ADD sub INT(2) DEFAULT 0;
';
	
Database::query($query);
	
?>