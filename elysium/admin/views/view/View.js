
class View extends Section{
	
	constructor(){
		super();
		this.addClass("View");
	
		this.container;
	
		this.opacity = 0;
		TweenLite.to(this.obj,0.2,{opacity:1});
		if(admin.nav){
			this.y = admin.nav.height;
		};

		//TODO refactor
		setTimeout(this.onResize.bind(this),1);

		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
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
			this.container.addClass("this.container");
			this.addChild(this.container);
		};
		this.container.addChild(target);
	};
	
	remove (target){
		this.container.removeChild(target);
	};
	
	shutDown (e){
		TweenLite.to(this.obj,0.2,{opacity:0,onComplete:this.onShutDown.bind(this)});
	};
	
	onShutDown (e){
		if(this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
		};
	};
};