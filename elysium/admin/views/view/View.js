
class View extends Section{
	
	constructor(){
		super();
		this.addClass("View");
	
		this.container;
	
		
		if(admin.nav){
			this.y = admin.nav.height;
		};

		setTimeout(this.onShow.bind(this));

		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
	};

	onShow(e){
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