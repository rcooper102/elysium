class Installer extends View{

	constructor(){
		super();
		this.addClass("Installer");
		
		this.fields = {
			"Database Name":"DB_NAME",
			"Database User":"DB_USER",
			"Database Password":"DB_PASS",
			"Database Host":"DB_HOST",
			"Admin Username":"ADMIN_USER",
			"Admin Password":"ADMIN_PASS",	
		};
		
		this.inputs = [];
		this.button;
		
		Body.addChild(this);
		
		var header = new Header(1);
		this.add(header);
		header.text = "Elysium";
		
		var header = new Header(2);
		this.add(header);
		header.text = "Installer";
		
		for(var i in this.fields){			
			var input = new StandardInput();
			input.text = i;
			this.add(input);
			this.inputs[this.fields[i]] = input;	
		};
		
		this.button = new Button();
		this.button.text = "Install";		
		this.add(this.button);
		
		this.button.addListener(MouseEvent.CLICK,this.onClick,this);
	};
	
	onClick(e){
		for(var i in this.inputs){
			if(this.inputs[i].value == ""){
				var modal = new Modal();
				modal.text = "All fields are mandatory.";
				modal.addButton("ok");	
				return;
			};
		};
		
		var ajax = new Ajax("./");
		ajax.addListener(AjaxEvent.COMPLETE,this.onComplete,this);
		var d = {};
		for(var i in this.inputs){
			d[i] = this.inputs[i].value;	
		};
		ajax.send(d);
	};
	
	onComplete(e){
		if(e.data.success == true){
			window.location.href = "/admin";	
		}else{
			var modal = new Modal();
			modal.text = "Unable to connect to database.";
			modal.addButton("ok");	
		};
	};
};