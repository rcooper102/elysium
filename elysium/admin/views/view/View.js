
class View extends Section{
	
	constructor(suppressShow){
		super();
		this.addClass("View");
	
		this.container;
		this._showing = false;
		this.showCount = 0;
		
		if(admin && admin.nav){
			this.y = admin.nav.height;
		};

		if(!suppressShow){
			setTimeout(this.show.bind(this));
		};

		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
		Window.addListener(WindowEvent.PULSE,this.onPulse,this);
	};

	onPulse(){
		this.showCount ++;
		if(this.showCount > 99){
			admin.addLoading();
			Window.removeListener(WindowEvent.PULSE,this.onPulse);
		};
	}

	show(e){
		Window.removeListener(WindowEvent.PULSE,this.onPulse);
		if(this.showCount > 99){
			admin.removeLoading();
		};
		this._showing = true;
		this.opacity = 1;
		this.onResize(null);
	};
	
	onResize (e){
		if(admin.nav){
			this.height = Window.height - admin.nav.height;
		}else{
			this.height = Window.height;
		};
	};
	
	get scrollY (){
		return this.obj.scrollTop;
	};
	
	add (target){
		if(!this.container){
			this.container = new Div();
			this.container.addClass("container");
			this.addChild(this.container);
		};
		this.container.addChild(target);
	};
	
	remove (target){
		this.container.removeChild(target);
	};
	
	shutDown (e){
		this.opacity = 0;
		this.addListener(TransitionEvent.COMPLETE,this.onShutDown,this);
	};
	
	onShutDown (e){
		this.removeListener(TransitionEvent.COMPLETE,this.onShutDown);
		if(this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
		};
	};
};