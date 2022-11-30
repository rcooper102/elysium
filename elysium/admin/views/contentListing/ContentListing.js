
class ContentListing extends View{ 
	
	constructor(target){
		super(true);
		this.addClass("ContentListing");
		
		this._id = target;
		this.items = [];
		this.itemContainer;
		this.publish;
		
		this.searchField;
		this.bothSwitch;
		this.publishedSwitch;
		this.unpublishedSwitch;
		this.switches = [];

		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"Application.getListing",target:this._id});
	};
	
	onLoad(e){
		this.show();
		this.publish = e.data.data.publish;
		
		var header = new Header(1);
		header.text = e.data.data.app.name;
		this.add(header);
		
		
		var a = new Anchor();
		a.addClass("slug");
		this.add(a);
		if(e.data.data.app.slug != "null"){
			a.href = a.text = "/"+e.data.data.app.slug;
			a.target = "_blank";
		};
		
		var filterContainer = new Div();
		filterContainer.addClass("filters");
		this.add(filterContainer);
		
		this.searchField = new StandardInput();
		filterContainer.addChild(this.searchField);
		this.searchField.addListener(InputEvent.CHANGE,this.onSearch,this);
		
		this.bothSwitch = new Button();
		this.bothSwitch.text = "All";
		filterContainer.addChild(this.bothSwitch);
		this.bothSwitch.addListener(MouseEvent.CLICK,this.onSetBoth,this);
		
		this.publishedSwitch = new Button();
		this.publishedSwitch.addClass("publishedSwitch");
		this.publishedSwitch.text = '<i class="fa fa-circle"></i>';
		filterContainer.addChild(this.publishedSwitch);
		this.publishedSwitch.addListener(MouseEvent.CLICK,this.onSetPublished,this);
		
		this.unpublishedSwitch = new Button();
		this.unpublishedSwitch.addClass("unpublishedSwitch");
		this.unpublishedSwitch.text = '<i class="fa fa-circle"></i>';
		filterContainer.addChild(this.unpublishedSwitch);
		this.unpublishedSwitch.addListener(MouseEvent.CLICK,this.onSetUnpublished,this);
		
		this.switches = [this.bothSwitch,this.publishedSwitch,this.unpublishedSwitch];
		this.setSwitches(this.bothSwitch);
		
		var add = new Button();
		add.text = '<i class="fa fa-file" aria-hthis._idden="true"></i> Create New';
		add.addClass("createNew")
		filterContainer.addChild(add);
		add.addListener(MouseEvent.CLICK,this.onAdd,this);
		
		
		this.itemContainer = new Div();
		this.add(this.itemContainer);
		
		for(var i in e.data.data.listing){
			var temp = new ContentListingItem(e.data.data.listing[i],this._id,this.publish,e.data.data.move_destinations);
			this.itemContainer.addChild(temp);
			this.items.push(temp);
			temp.addListener(Event.CHANGE,this.onSequenceChange,this);
			temp.addListener(Event.COMPLETE,this.onSequenceComplete,this);
			temp.addListener(Event.CLEAR,this.onClear,this);
		};		
	};
	
	onClear(e){
		for(var i = 0;i<this.items.length;i++){
			if(e.target == this.items[i]){
				this.itemContainer.removeChild(this.items[i]);
				this.items[i].clearListeners();
				this.items.splice(i,1);	
			};
		};
	};
	
	onSetUnpublished(e){
		this.setSwitches(this.unpublishedSwitch);
	};
	
	onSetPublished(e){
		this.setSwitches(this.publishedSwitch);
	};
	
	onSetBoth(e){
		this.setSwitches(this.bothSwitch);
	};
	
	setSwitches(target){		
		for(var i = 0;i<this.switches.length;i++){
			this.switches[i].active = false;			
			if(this.switches[i] == target){
				this.switches[i].active = true;	
			};
		};
		this.applyFilters();
	};
	
	applyFilters(){
		
		for(var i = 0;i<this.items.length;i++){
			var pubCheck = false;
			if(this.bothSwitch.active == true){
				pubCheck = true;
			}else if(this.items[i].published && this.publishedSwitch.active == true){
				pubCheck = true;
			}else if(!this.items[i].published && this.unpublishedSwitch.active == true){
				pubCheck = true;
			};			
			
			if((this.searchField.value == "" || this.items[i].data.title.toLowerCase().indexOf(this.searchField.value.toLowerCase()) > -1) && pubCheck){
				this.items[i].style.display = "block";	
			}else{
				this.items[i].style.display = "none";
			};
		};
	};
	
	onSearch(e){
		this.applyFilters();	
	};
	
	onAdd(e){
		Conductor.launch(["editPage",this._id]);
	};
	
	onSequenceComplete(e){
		if(!this.sequenceDebounce) {
			this.sequenceDebounce = 1;
			this.sequenceDebounceInt = setInterval(() => {
				this.sequenceDebounce ++;
				if(this.sequenceDebounce > 3) {
					this.sequenceDebounce = null;
					clearInterval(this.sequenceDebounceInt);
					var d = [];
					for(var i = 0;i<this.items.length;i++){
						d.push(this.items[i].data.id);
					};
					var ac = new Ajax(API);
					ac.send({method:"Application.setSequence",pages:d,app:this._id});
				}
			}, 1000);
		}
		this.sequenceDebounce = 1;
	};
	
	onSequenceChange(e){
		var newList = [];
		var added = false;
		for(var i = 0;i<this.items.length;i++){
			if(Window.mouseY < (this.items[i].coordinates.y)){
				if(!added){
					newList.push(e.target);
					added = true;
				};
			};
			if(this.items[i] != e.target){
				newList.push(this.items[i]);				
			};
		};
		if(!added){
			newList.push(e.target);
		};
		for(i = 0;i<newList.length;i++){
			this.itemContainer.addChild(newList[i]);
			newList[i].sequence = i;
		};
		this.items = newList;
	};
};



class ContentListingItem extends Div{
	
	constructor(data,app,canPublish,destinations){
		super();
		
		this.addClass("ContentListingItem");
		
		this._data = data;
		this._sequence = data.sequence;
		this.app = app;
		this.publish = canPublish;

		this.destinations = destinations;
		
		this._published;
		
		this.image;
		this.thumb;
		this.move;
	

		
		this.publishControl = new Div();
		this.publishControl.addClass("status");
		if(this.data.publish_date > 0){			
			this.published = true;
		}else{
			this.published = false;			
		};
			this.publishControl.text = '<i class="fa fa-circle"></i>';
			this.addChild(this.publishControl);
		if(this.publish){
				this.publishControl.addListener(MouseEvent.CLICK,this.onPublish,this);
		};
		this.thumb = new Div();
		this.thumb.addClass("thumb");
		this.addChild(this.thumb);
		this.thumb.addListener(MouseEvent.CLICK,this.onHeader,this);
		
		if(data.thumb != ""){
			this.image = new Image();
			this.image.onload = this.onThumb.bind(this);
			this.image.src = data.thumb+"?width=300&height=300";
		}else{
			this.thumb.text = '<i class="fa fa-file" aria-hidden="true"></i>';	
			this.thumb.opacity = 1;
		};
		
	
		
		
		var header = new Header(2);
		header.text = Strings.limit(data.title,35);
		this.addChild(header);
		header.addListener(MouseEvent.CLICK,this.onHeade,this);
		
		
		
		if(this.publish){
			var sequence = new Anchor();
			sequence.text = '<i class="fa fa-bars"></i>';
			this.addChild(sequence);
			sequence.obj.draggable = false;
			sequence.enableDrag();
			sequence.drag = this;
			sequence.addListener(MouseEvent.DRAG_START,this.onDrag,this);
			sequence.addListener(MouseEvent.DRAG_END,this.onDragEnd,this);
			sequence.addListener(MouseEvent.DRAG_MOVE,this.onDragMove,this);	
		};
		
		if(this.data.slug){
			var a = new Anchor();
			a.obj.title = a.href = "/" + this.data.slug;
			a.text = '<i class="fa fa-link"></i>';
			a.target = "_blank";
			this.addChild(a);	
		};
		
		if(this.publish || !this.data.publish_date > 0){	
			var edit = new Anchor();
			edit.text = '<i class="fas fa-pencil-alt"></i>';
			edit.href = "#!/editPage/"+this.app+"/"+this.data.id;
			this.addChild(edit);
		};
		
		
		if(this.publish && this.destinations.length > 0){
			this.move = new Anchor();
			this.move.text = '<i class="far fa-folder-open"></i>';			
			this.addChild(this.move);	
			this.move.addListener(MouseEvent.CLICK,this.onMove,this);
		};	
		
		if(this.publish){
			var remove = new Anchor();
			remove.text = '<i class="fa fa-times"></i>';			
			this.addChild(remove);	
			remove.addListener(MouseEvent.CLICK,this.onRemove,this);
		};	
	};
	
	onMove(e){
		var list = new DropDownList(true);
		var options = {};
		for(var i = 0;i<this.destinations.length;i++){
			options[	this.destinations[i]['id']] = this.destinations[i]['name'];
		};
		list.options = options;
		
		Body.addChild(list);
		list.style.position = "absolute";
		list.x = this.move.coordinates.x;
		list.y = this.move.coordinates.y;
		list.height = this.move.coordinates.height;
		list.width = 200;
		
		list.addListener(Event.CHANGE,this.onMoveSelect,this);
		list.addListener(Event.CLEAR,this.onMoveCancel,this);
		
		this.move.addClass("active");
	};
	
	onMoveSelect(e){
		this.move.removeClass("active");
		var ac = new Ajax(API);
		ac.send({method:"Application.movePage",id:this.data.id,destination:Number(e.target.value)});
		this.dispatch(new Event(Event.CLEAR,this));
	};
	
	onMoveCancel(e){
		this.move.removeClass("active");
	};
	
	
	
	onThumb(e){
		var img = new Img();
		this.thumb.addChild(img);
		img.src = this.image.src;
		
		var scale = 1;
		
		scale = this.thumb.width/this.image.width;	
		if(this.image.height * scale < this.thumb.height){
			scale = this.thumb.height/this.image.height;
		};
		
		img.width = this.image.width * scale;
		img.height = this.image.height * scale;
		
		img.x = this.thumb.width/2 - img.width/2;
		img.y= this.thumb.height/2 - img.height/2;
		
		setTimeout(this.showThumb.bind(this));
	};

	showThumb(){
		this.thumb.opacity = 1;
	};
	
	onHeader(e){
		Conductor.launch(["editPage",this.app,this.data.id]);
	};
	
	set published(target){		
		if(this._published !=target){			
			this._published = target;
			if(this._published){
				this.publishControl.addClass("published");
				this.publishControl.removeClass("unpublished");
			}else{
				this.publishControl.addClass("unpublished");
				this.publishControl.removeClass("published");
			};
		};
	};
	
	get published(){
		return this._published;
	};
	
	onPublish(e){
		var modal = new Modal();
		if(this.published){
			modal.text = "Are you sure you wish to unthis.publish this page?";
		}else{
			modal.text = "Are you sure you wish to this.publish this page?";
		};
		var btn = modal.addButton("Ok");
		btn.addListener(MouseEvent.CLICK,this.onPublishConfirm,this);
		modal.addButton("Cancel");
	};
	
	onPublishConfirm(e){
		var ac = new Ajax(API);
		
		var app = this.app.split("-");
		
		
		var parent = null;
		if(app.length > 1){
			parent = app[app.length-2];	
		};		
		app = app[0];
		
		if(this.published){
			ac.addListener(AjaxEvent.COMPLETE,this.onUnpublishComplete,this);
			ac.send({method:"Application.setPublished",page:this.data.id,app:app,target:0,parent:parent});
		}else{
			ac.addListener(AjaxEvent.COMPLETE,this.onPublishComplete,this);
			ac.send({method:"Application.setPublished",page:this.data.id,app:app,target:1,parent:parent});
		};
	};
	
	onUnpublishComplete(e){
		this.published = false;
	};
	
	onPublishComplete(e){
		this.published = true;
	};
	
	onRemove(e){
		var modal = new Modal();
		modal.text = "Are you sure you wish to delete this page?";
		
		var btn = modal.addButton("Ok");
		btn.addListener(MouseEvent.CLICK,this.onRemoveConfirm,this);
		modal.addButton("Cancel");
	};
	
	onRemoveConfirm(e){
		var ac = new Ajax(API);
		ac.send({method:"Application.deletePage",app:this.app,page:this.data.id});
		this.dispatch(new Event(Event.CLEAR,this));
	};
	
	onDragMove(e){
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	onDrag(e){
		this.opacity = 0.2;
		e.delta.style.zIndex = 500;
		e.delta.style.border = "1px solid #EEE";
	};
	
	onDragEnd(e){
		this.opacity = 1;
		this.dispatch(new Event(Event.COMPLETE,this));
	};
	
	get data(){
		return this._data;
	};
	
	get sequence(){
		return this._sequence;
	};
	
	set sequence(target){
		this._sequence =  target;
	};
};