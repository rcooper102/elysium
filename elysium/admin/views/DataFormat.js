function DataFormat(){
	
	var days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
	var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Dec"];
	
	this.formatCurrency = function(target){
		var val = Math.round(target * 100) / 100;	
		val = val.toFixed(2);
		val = DataFormat.numberWithCommas(val);
		return "$"+val;
	};
	
	this.largeCurrency = function(target){
		if(target < 1000){
			return DataFormat.formatCurrency(Math.round(Number(target))).split(".")[0];	
		}else if(target < 1000000){
			return "$"+Math.round(target/10)/100+"k";
		}else if(target < 1000000000){
			return "$"+Math.round(target/10000)/100+"m";
		}else{
			return "$"+Math.round(target/10000000)/100+"b";
		};
	};
	
	this.largeNumber= function(target){
		if(target < 1000){
			return target;	
		}else if(target < 1000000){
			return Math.round(target/10)/100+"k";
		}else if(target < 1000000000){
			return Math.round(target/10000)/100+"m";
		}else{
			return Math.round(target/10000000)/100+"b";
		};
	};
	
	this.monthYear = function(seconds){
		var d = d = new Date(seconds * 1000);	
		return months[d.getMonth()] + " " + d.getFullYear();
	};
	
	this.month = function(month){
		return months[month];	
	};
	
	this.numberWithCommas = function(x) {
		var parts = x.toString().split(".");
		parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
		return parts.join(".");
	};
	
	this.localizedDate = function(seconds){
		var d = d = new Date(seconds * 1000);
		return d.toLocaleDateString("en-us");
		
	};
	
	this.localizedTime = function(seconds){
		var d = d = new Date(seconds * 1000);
		return d.toLocaleTimeString("en-us");
		
	};
	
	
	this.weekday = function(index){
		return days[index];	
	};
	
	this.numericHoursToTime = function(hours){
		var p = "am";
		if(hours >= 12 && hours < 24){
			p = "pm";			
		};
		if(hours > 12){
			hours -= 12;		
		};
		return hours+":00"+p;
	};
	
	this.secondsToTime = function(seconds){		
		var hours = String(parseInt( seconds / 3600 ) % 24);
		var minutes = String(parseInt( seconds / 60 ) % 60);
		if(hours.length == 1){ hours = "0" + hours; };
		if(minutes.length == 1){ minutes = "0" + minutes; };
		return hours + ":" + minutes;			
	};
	
	this.secondsToTextTime = function(seconds){		
		var hours = String(parseInt( seconds / 3600 ) % 24);
		var minutes = String(parseInt( seconds / 60 ) % 60);	
		
		if(hours == 1){
			hours = hours + " hour";	
		}else{
			hours = hours + " hours";	
		};
		
		if(minutes == 1){
			minutes = minutes + " minute";	
		}else{
			minutes = minutes + " minutes";	
		};
		
			
		return hours + ", " + minutes;			
	};
};

var DataFormat = new DataFormat();