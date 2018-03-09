class Navigation extends Div{
	
	constructor(){
		super();
		this.addClass("Navigation");
		this.container;
		this.buttons = {};
		this._active = "";
		this.opacity = 0;
		this.loading = 0;
	};

	addLoading(){
		this.loading ++;
		if(this.loading > 0 && this.spinner){
			this.spinner.opacity = 0.2;
		};
	};

	removeLoading(){
		this.loading --;
		if(this.loading <= 0  && this.spinner){
			this.spinner.opacity = 0;
		};
	};
	
	onLoad(e){
		this.text = "";
		this.buttons = [];
		
		var isAdmin = e.data.data;
		
		this.container = new Div();
		this.container.addClass("container");
		this.addChild(this.container);
		
		var logout = this.createButton("Logout","logout");
		logout.addListener(MouseEvent.CLICK,this.onLogout,this);

		this.spinner = this.createButton('<i class="fa fa-sync"></i>',"spinner");
		
		this.buttons['content'] = this.createButton("Content",null,"#!/content");
		
		this.buttons['user'] = new NavigationDropDownButton();
		this.buttons['user'].text = "User";
		this.buttons['user'].buttons = [];
		this.buttons['user'].buttons.push({name:'<i class="fa fa-lock" aria-hidden="true"></i> Change Password',url:"#!/password"});
		if(isAdmin){this.buttons['user'].buttons.push({name:'<i class="fa fa-users" aria-hidden="true"></i> Users',url:"#!/users"});};		
		this.container.addChild(this.buttons['user']);
		
		if(isAdmin){
			this.buttons['config'] = new NavigationDropDownButton();
			this.buttons['config'].text = "Config";
			this.buttons['config'].buttons = [];
			this.buttons['config'].buttons=[
				{name:'<i class="fa fa-cog" aria-hidden="true"></i> Settings',url:"#!/settings"},
				{name:'<i class="fa fa-cubes" aria-hidden="true"></i> Applications',url:"#!/apps"}
			];	
			this.container.addChild(this.buttons['config']);
		};
		
		
		this.active = this._active;
	};
	
	set active(target){
		this._active = target;
		for(let i in this.buttons){						
			if(i == this._active){
				this.buttons[i].active = true;
			}else{
				this.buttons[i].active = false;
			};
		};
	};
	
	get active(){
		return this._active;
	};
	
	onLogout(e){
		this.dispatch(new NavigationEvent(NavigationEvent.LOGOUT));
	};
	
	createButton(name,className,url){
		var btn = new Button();
		btn.text = name
		if(className){
			btn.addClass(className);
		};
		if(url){
			btn.href = url;
		};
		this.container.addChild(btn);
		return btn;	
	}
	
	loggedOut(){
		this.opacity = 0;
		this.addListener(TransitionEvent.COMPLETE,this.onLoggedOut,this);
	};
	
	onLoggedOut(){
		this.removeListener(TransitionEvent.COMPLETE,this.onLoggedOut,this);
	};
	
	loggedIn(){	
		this.opacity = 1;
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"User.isAdmin"});
	};
};

NavigationEvent.LOGOUT = "NavigationEvent.LOGOUT";

function NavigationEvent(type){
	this.type = type;
};

class NavigationDropDownButton extends Button{
	constructor(){
		super();
		this._buttons;
		this.container;
		this.addListener(MouseEvent.OVER,this.onOver,this);
		this.addListener(MouseEvent.CLICK,this.onOver,this);
	};
	
	get buttons(){ return this._buttons; };
	set buttons(target){
		this._buttons = target;	
	};
	
	onOver(e){
		if(!this.container){
			this.container = new Div();
			this.container.addClass("NavigationDropDown");
			this.addClass("Button-active");
			Body.addChild(this.container);
			Window.addListener(WindowEvent.RESIZE,this.onResize,this);
			Window.addListener(MouseEvent.MOVE,this.onMove,this);
			if(this.buttons){
				for(var i = 0;i<this.buttons.length;i++){
					var btn = new Button();
					btn.text = this.buttons[i].name;
					btn.href = this.buttons[i].url;
					this.container.addChild(btn);
					btn.addListener(MouseEvent.CLICK,this.onClose,this);
				};
			};
			this.onResize(null);
		};
	};
	
	onMove(e){
		var point = new Point(Window.mouseX,Window.mouseY);
		if(this.container){
			if(!this.isWithin(point,this.coordinates) && !this.isWithin(point,this.container.coordinates)){
				this.onClose(null);
			};
		};
	};
	
	onClose(e){
		Window.removeListener(WindowEvent.RESIZE,this.onResize);
		Window.removeListener(MouseEvent.MOVE,this.onMove);
		Body.removeChild(this.container);				
		this.removeClass("Button-active");
		this.container = null;
	};
	
	isWithin(point,rectangle){
		if(point.x > rectangle.x && point.x < rectangle.x +rectangle.width && point.y > 0.9*rectangle.y && point.y < 1.1*rectangle.y + rectangle.height){
			return true;
		}else{
			return false;	
		};
	};
	
	onResize(e){
		this.container.x = this.coordinates.x;
		this.container.y = this.coordinates.y + Window.scrollY + this.coordinates.height - 2;	
	};
	
	set text(target){
		super.text = target +' <i class="fa fa-caret-down" aria-hidden="true"></i>';
	};
};