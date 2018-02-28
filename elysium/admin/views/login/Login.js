class Login extends View{
	
	constructor(){
		super();
	
		this.addClass("Login");
		
		this.username;
		this.password;
		this.btn;
	
		var logo = new Header(1);
		this.addChild(logo);
		logo.text = "Elysium";
		
		this.username = new StandardInput();
		this.addChild(this.username);
		
		this.password = new StandardInput(true);
		this.addChild(this.password);		
		
		this.btn = new Button();
		this.addChild(this.btn);
		this.btn.text = "Login";
		
		//TODO Refactor
		setTimeout(this.onLoad.bind(this),1);
		
		this.btn.addListener(MouseEvent.CLICK,this.onSubmit,this);
		Window.addListener(KeyboardEvent.UP,this.onKey,this);
	};
	
	onSubmit(){
		this.login();
	};
	
	onKey(e){
		if(e.code == 13){
			this.login();
		};
	};
	
	onLoad(e){
		this.username.focus();
	};
	
	login(){
		Window.removeListener(KeyboardEvent.UP,this.onKey);	
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLogin,this);
		ac.send({method:"User.login",username:this.username.value.toLowerCase(),password:this.password.value});
		
		admin.addLoading();
	};
	
	onLogin(e){
		admin.removeLoading();
		if(e.data.data.success){
			this.dispatch(new Event(Event.COMPLETE,this.username.value));
		}else{
			Window.addListener(KeyboardEvent.UP,this.onKey,this);
			this.username.error = "Oops, try again!";
			this.username.focus();
			this.username.select();
		};
	};
};

