function Content(){ extend(View,this);
	
	var self = this;
	this.addClass("Content");
	
	this.Content = function(e){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Content";
		self.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"Application.getEditableApps"});
		admin.addLoading();
	};
	
	var onLoad = function(e){
		
		admin.removeLoading();
		for(var i in e.data.data){
			var temp = new ContentItem(e.data.data[i]);
			self.add(temp);
		};
		
	};
	
	this.RESOLVE(Content);
};


function ContentItem(data){ extend(Anchor,this);
	
	var self = this;
	this.addClass("ContentItem");
	
	this.data = data;
	
	this.ContentItem = function(){
		var header = new Header(2);
		header.text = this.data.name;
		self.addChild(header);	
		this.href = "#!/contentListing/"+this.data.id;
	};
	
	this.RESOLVE(ContentItem);
};