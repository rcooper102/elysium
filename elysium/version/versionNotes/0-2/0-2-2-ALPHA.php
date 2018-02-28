<?php

$query = '
	ALTER TABLE applications ADD parent_app INT(3) DEFAULT 0;
';
	
Database::query($query);
	
?>