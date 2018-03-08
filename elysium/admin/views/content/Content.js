class Content extends View{
	
	constructor(){
		super(true);
		this.addClass("Content");
	
		var header = new Header(1);
		header.text = "Content";
		this.add(header);
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"Application.getEditableApps"});
	};
	
	onLoad(e){
		this.show();
		for(var i in e.data.data){
			var temp = new ContentItem(e.data.data[i]);
			this.add(temp);
		};
		
	};
};


class ContentItem extends Anchor{
	constructor(data){
		super();
		this.addClass("ContentItem");
		this.data = data;
		var header = new Header(2);
		header.text = this.data.name;
		this.addChild(header);	
		this.href = "#!/contentListing/"+this.data.id;
	};
};