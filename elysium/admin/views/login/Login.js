
function Login (){ extend(View,this);
	
	var self = this;
	self.addClass("Login");
	
	var username;
	var password;
	var btn;
	
	
	this.Login = function(){
		View.prototype.View.call(self);
		var logo = new Header(1);
		self.addChild(logo);
		logo.text = "Elysium";
		
	
			
		username = new StandardInput();
		self.addChild(username);
		
		password = new StandardInput(true);
		self.addChild(password);		
		
		btn = new Button();
		self.addChild(btn);
		btn.text = "Login";
		
		setTimeout(onLoad,1);
		
		btn.addListener(MouseEvent.CLICK,onSubmit);
		Window.addListener(KeyboardEvent.UP,onKey);
	};
	
	var onSubmit = function(){
		login();
	};
	
	var onKey = function(e){
		if(e.code == 13){
			login();
		};
	};
	
	var onLoad = function(e){
		username.focus();
	};
	
	var login = function(){
		Window.removeListener(KeyboardEvent.UP,onKey);	
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLogin);
		ac.send({method:"User.login",username:username.value.toLowerCase(),password:password.value});
		
		admin.addLoading();
	};
	
	var onLogin = function(e){
		admin.removeLoading();
		if(e.data.data.success){
			self.dispatch(new Event(Event.COMPLETE,username.value));
		}else{
			Window.addListener(KeyboardEvent.UP,onKey);
			username.error = "Oops, try again!";
			username.focus();
			username.select();
		};
	};
	
	this.RESOLVE(Login);
};

