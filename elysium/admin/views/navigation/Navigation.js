
function Navigation(){ extend(Div,this);
	
	var self = this;
	self.addClass("Navigation");
	
	var container;
	var buttons = {};
	var _active = "";
	
	this.Navigation = function(){
		self.opacity = 0;
	};
	
	var onLoad = function(e){
		self.text = "";
		buttons = [];
		
		var isAdmin = e.data.data;
		
		container = new Div();
		container.addClass("container");
		self.addChild(container);
		
		var logout = createButton("Logout","logout");
		logout.addListener(MouseEvent.CLICK,onLogout);
		
		buttons['content'] = createButton("Content",null,"#!/content");
		
		buttons['user'] = new NavigationDropDownButton();
		buttons['user'].text = "User";
		buttons['user'].buttons = [];
		buttons['user'].buttons.push({name:'<i class="fa fa-lock" aria-hidden="true"></i> Change Password',url:"#!/password"});
		if(isAdmin){buttons['user'].buttons.push({name:'<i class="fa fa-users" aria-hidden="true"></i> Users',url:"#!/users"});};		
		container.addChild(buttons['user']);
		
		if(isAdmin){
			buttons['config'] = new NavigationDropDownButton();
			buttons['config'].text = "Config";
			buttons['config'].buttons = [];
			buttons['config'].buttons=[
				{name:'<i class="fa fa-cog" aria-hidden="true"></i> Settings',url:"#!/settings"},
				{name:'<i class="fa fa-cubes" aria-hidden="true"></i> Applications',url:"#!/apps"}
			];	
			container.addChild(buttons['config']);
		};
		
		
		self.active = _active;
	};
	
	this.SET_active = function(target){
		_active = target;
		for(var i in buttons){						
			if(i == _active){
				buttons[i].active = true;
			}else{
				buttons[i].active = false;
			};
		};
	};
	
	this.GET_active = function(){
		return _active;
	};
	
	var onLogout = function(e){
		self.dispatch(new NavigationEvent(NavigationEvent.LOGOUT));
	};
	
	var createButton = function(name,className,url){
		var btn = new Button();
		btn.text = name
		if(className){
			btn.addClass(className);
		};
		if(url){
			btn.href = url;
		};
		container.addChild(btn);
		return btn;	
	}
	
	this.loggedOut = function(){
		TweenLite.to(self.obj,0.5,{opacity:0,onComplete:onLoggedOut});
	};
	
	var onLoggedOut = function(){
		self.style.visibility = "hidden";
	};
	
	this.loggedIn = function(){
		self.obj.style.visibility = "visible";		
		TweenLite.to(self.obj,0.5,{opacity:1});
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"User.isAdmin"});
	};
	
	this.RESOLVE(Navigation);
	
};

NavigationEvent.LOGOUT = "NavigationEvent.LOGOUT";

function NavigationEvent(type){
	this.type = type;
};

function NavigationDropDownButton(){ extend(Button,this);
	var self = this;
	
	var _buttons;
	
	var container;
	
	this.NavigationDropDownButton = function(){
		this.addListener(MouseEvent.OVER,onOver);
		this.addListener(MouseEvent.CLICK,onOver);
	};
	
	this.GET_buttons = function(){ return _buttons; };
	this.SET_buttons = function(target){
		_buttons = target;	
	};
	
	var onOver = function(e){
		if(!container){
			container = new Div();
			container.addClass("NavigationDropDown");
			self.addClass("Button-active");
			Body.addChild(container);
			Window.addListener(WindowEvent.RESIZE,onResize);
			Window.addListener(MouseEvent.MOVE,onMove);
			if(self.buttons){
				for(var i = 0;i<self.buttons.length;i++){
					var btn = new Button();
					btn.text = self.buttons[i].name;
					btn.href = self.buttons[i].url;
					container.addChild(btn);
					btn.addListener(MouseEvent.CLICK,onClose);
				};
			};
			onResize(null);
		};
	};
	
	var onMove = function(e){
		var point = new Point(Window.mouseX,Window.mouseY);
		if(container){
			if(!isWithin(point,self.coordinates) && !isWithin(point,container.coordinates)){
				onClose(null);
			};
		};
	};
	
	var onClose = function(e){
		Window.removeListener(WindowEvent.RESIZE,onResize);
		Window.removeListener(MouseEvent.MOVE,onMove);
		Body.removeChild(container);				
		self.removeClass("Button-active");
		container = null;
	};
	
	var isWithin = function(point,rectangle){
		if(point.x > rectangle.x && point.x < rectangle.x +rectangle.width && point.y > 0.9*rectangle.y && point.y < 1.1*rectangle.y + rectangle.height){
			return true;
		}else{
			return false;	
		};
	};
	
	var onResize = function(e){
		container.x = self.coordinates.x;
		container.y = self.coordinates.y + Window.scrollY + self.coordinates.height;	
	};
	
	this.SET_text = function(target){
		Button.prototype.SET_text.call(this,target+' <i class="fa fa-caret-down" aria-hidden="true"></i>');
	};
	
	this.RESOLVE(NavigationDropDownButton);
};