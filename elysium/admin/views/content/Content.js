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

		let items = e.data.data;

		let root = items.filter((item) => {
			return item['parent'] === "0" ? 1 : 0;
		});

		root.forEach((rootItem) => {
			var temp = new ContentItem(rootItem);
			this.add(temp);

			items.forEach((item) => {
				if(item.parent == rootItem.id) {
					var temp = new ContentItem(item, true);
					this.add(temp);
				}
			});
		});
		
	};
};


class ContentItem extends Anchor{
	constructor(data, subApp){
		super();
		this.addClass("ContentItem");
		this.data = data;
		var header = new Header(2);
		header.text = this.data.name;
		if(subApp){
			header.text = '<i class="fas fa-level-down-alt"></i> '+header.text;	
		};
		this.addChild(header);	
		this.href = "#!/contentListing/"+this.data.id;
	};
};