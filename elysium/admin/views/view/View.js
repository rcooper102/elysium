
function View(){ extend(Section,this);
	
	var self = this;
	self.addClass("View");
	
	var container;
	
	this.View = function(){
		self.opacity = 0;
		TweenLite.to(self.obj,0.2,{opacity:1});
		if(admin.nav){
			self.y = admin.nav.height;
		};
		setTimeout(onResize,1);
		Window.addListener(WindowEvent.RESIZE,onResize);
	};
	
	var onResize = function(e){
		if(admin.nav){
			self.height = Window.height - admin.nav.height;
		}else{
			self.height = Window.height;
		};
	};
	
	self.GET_scrollY = function(){
		return self.obj.scrollTop;
	};
	
	this.add = function(target){
		if(!container){
			container = new Div();
			container.addClass("container");
			self.addChild(container);
		};
		container.addChild(target);
	};
	
	this.remove = function(target){
		container.removeChild(target);
	};
	
	this.shutDown = function(e){
		TweenLite.to(self.obj,0.2,{opacity:0,onComplete:onShutDown});
	};
	
	var onShutDown = function(e){
		if(self.obj.parentNode){
			self.obj.parentNode.removeChild(self.obj);
		};
	};
	
	this.RESOLVE(View);
};