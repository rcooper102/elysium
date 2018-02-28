function Apps(){ extend(View,this);
	
	var self = this;
	self.addClass("Apps");
	
	this.Apps = function(){
		View.prototype.View.call(self);
		var header = new Header(1);
		header.text = "Applications";
		self.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,onLoad);
		ac.send({method:"Application.getApps"});
		admin.addLoading();
	};
	
	var onLoad = function(e){
		admin.removeLoading();
		var add = new Button();
		add.text = '<i class="fa fa-cubes" aria-hidden="true"></i> New Application';
		self.add(add);
		add.addListener(MouseEvent.CLICK,onAdd);
		
		var parents = [];
		var subs = {};
		
		for(var i in e.data.data){
			if(e.data.data[i].parent_app == 0){
				parents.push(e.data.data[i]);	
			}else{
				if(!subs[e.data.data[i].parent_app]){
					subs[e.data.data[i].parent_app] = [];
				};
				subs[e.data.data[i].parent_app].push(e.data.data[i]);
			};
		};
		
		for(var i = 0 ;i < parents.length;i++){
			var temp = new AppsItem(parents[i]);
			self.add(temp);
			if(subs[parents[i].id]){
				for(var j in	subs[parents[i].id]){
					temp = new AppsItem(subs[parents[i].id][j],true);
					self.add(temp);	
				};
			};
		};
		
	};
	
	var onAdd = function(e){
		Conductor.launch(["editApp"]);
	};
	
	this.RESOLVE(Apps);
	
};


function AppsItem(data,subApp){ extend(Anchor,this);
	
	var self = this;
	this.addClass("AppsItem");
	
	this.data = data;
	var subApp = subApp;
	
	if(subApp){
		this.addClass("AppsItem-sub");
	};
	
	
	this.AppsItem = function(){
		var header = new Header(2);
		header.text = this.data.name;
		if(subApp){
			header.text = '<i class="fa fa-level-up"></i> '+header.text;	
		};
		if(this.data.sub == "1"){
			header.text = '<em>'+header.text+' </em>';	
		}else{
			header.text = header.text;		
		};
		self.addChild(header);	
		this.href = "#!/editApp/"+this.data.id;
	};
	
	this.RESOLVE(AppsItem);
};