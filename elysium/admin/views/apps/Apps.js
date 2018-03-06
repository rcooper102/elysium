class Apps extends View{
	
	constructor(){
		super()
		this.addClass("Apps");

		var header = new Header(1);
		header.text = "Applications";
		this.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"Application.getApps"});
		admin.addLoading();
	};
	
	onLoad(e){
		admin.removeLoading();
		var add = new Button();
		add.text = '<i class="fa fa-cubes" aria-hidden="true"></i> New Application';
		this.add(add);
		add.addListener(MouseEvent.CLICK,this.onAdd,this);
		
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
			this.add(temp);
			if(subs[parents[i].id]){
				for(var j in	subs[parents[i].id]){
					temp = new AppsItem(subs[parents[i].id][j],true);
					this.add(temp);	
				};
			};
		};
		
	};
	
	onAdd(e){
		Conductor.launch(["editApp"]);
	};
};


class AppsItem extends Anchor{
	
	constructor(data,subApp){
		super();
		this.addClass("AppsItem");
		
		this.data = data;
		this.subApp = subApp;
		
		if(this.subApp){
			this.addClass("AppsItem-sub");
		};
		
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
		this.addChild(header);	
		this.href = "#!/editApp/"+this.data.id;
	};
};