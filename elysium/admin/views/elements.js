class CalendarPicker extends Div{

	static get months(){ return ["January","February","March","April","May","June","July","August","September","October","November","December"]; };
	static get days(){ return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]; };

	constructor(){
		super();
		this.addClass("CalendarPicker");
		this._value;
		this.snapshot;
		this.daySnapshot;
	
		this.dragger = new Dragger();
		this.addChild(this.dragger);
		this.dragger.text = '<i class="fa fa-arrows" aria-hidden="true"></i>';
		this.dragger.addListener(Event.CHANGE,this.onDrag,this);
		this.dragger.addListener(MouseEvent.DOWN,this.onSnapshot,this);
		
		this.button = new Div();
		this.button.addClass("button");
		this.addChild(this.button);
		
		this.clear = new Button();
		this.addChild(this.clear);
		this.clear.text = "X";
		this.clear.addListener(MouseEvent.CLICK,this.onClear,this);
		
		this.value = null;
		this.button.addListener(MouseEvent.CLICK,this.onClick,this);		
	};
	
	get value (){ if(this._value){ return this._value.getTime(); }else{ return null; }; };
	set value (target){
		if(target){
			this._value = new Date(target);
			this._value.setMilliseconds(0);
			this._value.setSeconds(0);
			this._value.setMinutes(0);
			this._value.setHours(0);		
			this.button.text = '<i class="fa fa-calendar" aria-hidden="true"></i><span>' + CalendarPicker.months[this._value.getMonth()] + " " + this._value.getDate() + ", " + this._value.getFullYear() + "</span>";
		}else{
			this.button.text = '<i class="fa fa-calendar" aria-hidden="true"></i>';
			this._value = null;		
		};
	};
	
	onSnapshot (e){
		if(!this._value){
			this.today();
		};
		this.snapshot = new Date(this._value.getTime());
		this.daySnapshot = this._value.getDate();
	};
	
	today (e){
		this.value = new Date().getTime();	
	};
	
	onDrag (e){
		var d = new Date(this.snapshot.getTime());		
		d.setMonth(d.getMonth() + Math.round(e.target.y*0.1));		
		
		var maxDays = new Date(d.getFullYear(),d.getMonth()+1,0).getDate();	
		
		var s = this.daySnapshot + Math.round(e.target.x*0.6);	
		
		if(s > maxDays){
			s = s-(Math.floor((s-1)/maxDays)*maxDays);
		}else if(s < 0){
			s = 1+s + Math.ceil((-1*s)/(maxDays))*(maxDays);				
		};
		
		d.setDate(s);	
		this.value = d.getTime();
		this.dispatch(new Event(Event.CHANGE,this));
	};
	
	onClear (e){
		this.value = null;	
	};
	
	onClick (e){
		var picker = new CalendarPickerModal(this);
		picker.value = this.value;
		picker.addListener(Event.CHANGE,this.onChange,this);	
	};
	
	onChange (e){
		this.value = e.target.value;	
		this.dispatch(new Event(Event.CHANGE,this));
	};
};

class CalendarPickerModal extends Div{

	constructor(parent){
		super();
		this.addClass("CalendarPickerModal");
		
		this.parent = parent;
		this.bg;
		this.container;
		this._value;
		this.currentMonth;
		this.selectedDate;
		this.nav;
		this.days = [];
		this.month;
		this.year;
		this.nextMonth;
		this.prevMonth;
		this.today = new Date();

		Body.addChild(this);	
		
		this.bg = new Div();
		this.bg.addClass("background");
		this.addChild(this.bg);
		this.bg.addListener(MouseEvent.CLICK,this.shutDown,this);
		
		this.container = new Div();
		this.container.addClass("container");
		this.addChild(this.container);
		
		this.nav = new Div();
		this.nav.addClass("nav");
		this.container.addChild(this.nav);
		
		this.prevMonth = new Div();
		this.prevMonth.addClass("next");
		this.prevMonth.text = '<i class="fa fa-caret-left" aria-hidden="true"></i>';
		this.nav.addChild(this.prevMonth);
		this.prevMonth.addListener(MouseEvent.CLICK,this.onPrev,this);
		
		this.current = new Div();
		this.current.addClass("current");
		this.nav.addChild(this.current);
		
		this.nextMonth = new Div();
		this.nextMonth.addClass("next");
		this.nextMonth.text = '<i class="fa fa-caret-right" aria-hidden="true"></i>';
		this.nav.addChild(this.nextMonth);
		this.nextMonth.addListener(MouseEvent.CLICK,this.onNext,this);
		
		this.month = new Dragger();
		this.current.addChild(this.month);
		this.month.addListener(MouseEvent.DOWN,this.onSnapshot,this);
		this.month.addListener(Event.CHANGE,this.onMonthDrag,this);
		
		this.year = new Dragger();
		this.current.addChild(this.year);
		this.year.addListener(MouseEvent.DOWN,this.onSnapshot,this);
		this.year.addListener(Event.CHANGE,this.onYearDrag,this);
		
		for(var i = 0;i<42;i++){
			var day = new CalendarPickerModalDay();
			day.id = i;
			day.date = i;
			this.container.addChild(day);
			this.days.push(day);
			day.addListener(Event.ACTIVATE,this.onDay,this);
		};
				
		this.onResize(null);
		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
	};
	
	onResize (e){
		this.bg.width = Window.width;
		this.bg.height = Window.height;		
		this.bg.x = 0;
		this.bg.y = admin.scrollY;	
		this.container.x = this.parent.coordinates.x;
		this.container.y = this.parent.coordinates.y + this.parent.coordinates.height - admin.scrollY;
		if(this.container.y + this.container.coordinates.height - admin.scrollY > Window.height){
			this.container.y = this.parent.coordinates.y - this.container.coordinates.height - admin.scrollY;
		}; 	
	};
	
	
	get value (){ return this._value.getTime(); };
	set value (target){
		if(!target){
			target = new Date()	
		};
		if(!this.currentMonth){
			this.currentMonth = new Date(target);	
		};
		this._value = new Date(target);	
		this.updateDisplay();		
	};
	
	updateDisplay (){
		var first = new Date(this.currentMonth.getTime());
		first.setDate(1);
		this.monthLength = new Date(first.getYear(), first.getMonth()+1, 0).getDate();
		var start = first.getDay();
		for(var i = 0;i<this.days.length;i++){
			this.days[i].date = "";	
		};
		this.container.height = 380;
		for(i = 0;i<this.monthLength;i++){
			if(this.days[i+start]){
				this.days[i+start].date = i + 1;	
			};
			if(i+start > 34){
				this.container.height = 440;
			};
			if(this.currentMonth.getMonth() == this.today.getMonth() && this.currentMonth.getYear() == this.today.getYear() && i + 1 == this.today.getDate()){
				this.days[i+start].addClass("today");	
			}else{
				this.days[i+start].removeClass("today");	
			};			
			if(this.currentMonth.getMonth() == this._value.getMonth() && this.currentMonth.getYear() == this._value.getYear() && i + 1 == this._value.getDate()){
				this.days[i+start].addClass("active");	
			}else{
				this.days[i+start].removeClass("active");	
			};
		};
		this.month.text = CalendarPicker.months[this.currentMonth.getMonth()];
		this.year.text = this.currentMonth.getFullYear();	
	};
	
	onPrev (e){
		this.cycleMonth(-1);
	};	
	
	onNext (e){
		this.cycleMonth(1);
	};
	
	cycleMonth (target){
		var d = new Date(this.currentMonth.getTime());
		d.setMonth(d.getMonth() + target);
		this.currentMonth = d;
		this.updateDisplay();
	};
	
	onDay (e){
		var d = new Date(this._value.getTime());
		d.setMonth(this.currentMonth.getMonth());
		d.setDate(e.target);
		this.value = d.getTime();
		this.dispatch(new Event(Event.CHANGE,this));
		this.shutDown();
	};
	
	onSnapshot (e){
		this.selectedDate = new Date(this.currentMonth.getTime());	
	};
	
	onMonthDrag (e){
		var d = new Date(this.selectedDate.getTime());		
		d.setMonth(d.getMonth() + Math.round(e.target.x*0.3));
		this.currentMonth = d;
		this.updateDisplay();
	};
	
	onYearDrag (e){
		var d = new Date(this.selectedDate.getTime());		
		d.setYear(d.getFullYear() + Math.round(e.target.x*0.3));
		this.currentMonth = d;
		this.updateDisplay();
	};
	
	shutDown (e){
		Body.removeChild(this);	
	};
};

class CalendarPickerModalDay extends Div{

	constructor(){
		super();
		this.addClass("CalendarPickerModalDay");
	
		this._id;
		this._date;
	
		this.addListener(MouseEvent.CLICK,this.onClick,this);
	};
	
	onClick (e){
		if(this._date != ""){
			this.dispatch(new Event(Event.ACTIVATE,this._date));	
		};
	};
	
	get id (){ return this._id; };
	set id (target){ this._id = target; };
	
	get date (){ return this._date; };
	set date (target){
		this._date = target;
		this.text = target;	
	};
};

class Dragger extends Div{

	constructor(){
		super();
		this.addClass("Dragger");
	
		this.start;
		this.blocker;
		this.addListener(MouseEvent.DOWN,this.onDown,this);	
	};
	
	onDown (e){
		this.start = new Point(Window.mouseX,Window.mouseY);
		Body.addListener(MouseEvent.UP,this.onUp,this);
		Window.addListener(MouseEvent.MOVE,this.onMove,this);	
		
		this.blocker = new Div();
		this.blocker.addClass("DraggerBlocker");
		Body.addChild(this.blocker);
		this.blocker.width = Window.width;
		this.blocker.height = Window.height;
		this.blocker.y = admin.scrollY;
	};
	
	onMove (e){
		window.getSelection().removeAllRanges();
		this.dispatch(new Event(Event.CHANGE,new Point(-1*Math.round((this.start.x - Window.mouseX)/10),-1*Math.round((this.start.y - Window.mouseY)/10))));
	};
	
	onUp (e){
		Body.removeListener(MouseEvent.UP,this.onUp);
		Window.removeListener(MouseEvent.MOVE,this.onMove);	
		if(this.start.x == Window.mouseX && this.start.y == Window.mouseY){
			this.dispatch(new Event(Event.ACTIVATE,this.start));	
		};
		Body.removeChild(this.blocker);
	};
};


class JSONConfigModal extends EventDispatcher{
	constructor(text){
		super();
		this.text = text;
		
		this._value = null;
	

		this.modal = new Modal();	
		this.modal.text = text;
		
		this.input = new TextArea();
		this.modal.content.addChild(this.input);
		this.input.addListener(InputEvent.CHANGE,this.onChange,this);
		
		this.button = this.modal.addButton("Save");
		this.button.addListener(MouseEvent.CLICK,this.onComplete,this);
		
		this.modal.addButton("Cancel");	
	};
	
	onComplete (e){
		this.dispatch(new Event(Event.COMPLETE,this));	
	};
	
	onChange (e){
		try{
			this._value = JSON.parse(this.input.value);
			this.button.style.pointerEvents = "auto";
			this.button.opacity = 1;
		}catch(e){
			this.button.style.pointerEvents = "none";
			this.button.opacity = 0.5;
			this._value = null;	
		};		
	};
	
	get value (){
		return this._value;
	};
	
	set value (target){
		this._value = target;
		if(this._value){
			this.input.value = JSON.stringify(this._value,null,4);	
		};
	};
};


class SubAppConfigModal extends EventDispatcher{
	constructor(text,appId){
		super();
		this.text = text;
		this.input;
		this.button;
		this.appId = appId;
		this._value = null;	
	
		this.modal = new Modal();	
		this.modal.text = text;	
		
		this.dropDownList = new DropDownList(false,Window);
		
		
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onLoad,this);
		ac.send({method:"Application.getSubApps"});
	};
	
	onLoad (e){		
		var vals = {};
		for(var i = 0;i<e.data.data.length; i++){
			if(e.data.data[i].id != this.appId){
				vals[e.data.data[i].id] = e.data.data[i].name;
			};
		};
		
		this.dropDownList.options = vals;
		if(this._value && this._value != ""){
			this.dropDownList.value = this._value;
		}else{
			for(var i in vals){
				this.dropDownList.value = i;
				break;
			};
		};
		
		this.modal.content.addChild(this.dropDownList);
		
		this.button = this.modal.addButton("Save");
		this.button.addListener(MouseEvent.CLICK,this.onComplete,this);	
	};
	
	onComplete (e){
		this.dispatch(new Event(Event.COMPLETE,this));
	};
	
	get value (){
		return this.dropDownList.value;
	};
	
	set value (target){
		this._value = target;		
	};
};


class DropDownList extends Div{
	
	constructor(listOnly,scrollField){
		super();
		this.addClass("DropDownList");
	
		this.button;
		this._value;
		this._defaultText;
		this._options;
		
		this.list;
		this.blocker;
		this.listOnly = listOnly;
		
		this.scrollField = scrollField;
		if(!this.scrollField){
			this.scrollField = admin;	
		};

		if(this.listOnly){
			this.button = this;
			this.addClass("DropDownList-noButton");
			setTimeout(this.onClick.bind(this),1);
		}else{
			this.button = new Button();
			this.addChild(this.button);
			this.button.addListener(MouseEvent.CLICK,this.onClick,this);
		};
	};
	
	get value (){ return this._value; };
	set value (target){
		if(this._options && this._options[target]){
			this._value = target;
			if(!this.listOnly){
				this.button.text = this._options[target]
			};
		}else{
			if(!this.listOnly){
				this.button.text = this.defaultText;
			};
			this._value = null;	
		};		
	};
	
	get defaultText (){ return this._defaultText; };
	set defaultText (target){
		this._defaultText = target;
		if(!this.value && !this.listOnly){
			this.button.text = target;	
		};
	};
	
	get options (){ return this._options; };
	set options (target){
		this._options = target;
	};
	
	onClick (e){
		if(this.list){
			Body.removeChild(this.list);
			Body.removeChild(this.blocker);
			this.list = null;	
			this.blocker = null;
			Window.removeListener(WindowEvent.RESIZE,this.onResize,this);
		}else{
			this.blocker = new Div();
			this.blocker.addClass("DropDownListBlocker");
			Body.addChild(this.blocker);
			this.blocker.addListener(MouseEvent.CLICK,this.onBlocker,this);
			this.list = new Div();
			this.list.addClass("DropDownListOptions");
			if(this.options){
				for(var i in this.options){
					var temp = new Button();
					temp.text = this.options[i];
					temp.obj.setAttribute("val",i);
					this.list.addChild(temp);
					temp.addListener(MouseEvent.CLICK,this.onSelect,this);
				};
			};
			setTimeout(this.onShowList.bind(this),1);
			Body.addChild(this.list);	
			this.onResize(null);
			Window.addListener(WindowEvent.RESIZE,this.onResize,this);
		};
	};
	
	onBlocker (e){
		this.onClick(null);
		this.dispatch(new Event(Event.CLEAR,this));	
	};
	
	onShowList (e){
		this.list.opacity = 1;	
	};
	
	onSelect (e){
		this.value = e.target.obj.getAttribute("val");
		this.onClick(null);
		this.dispatch(new Event(Event.CHANGE,this));	
		if(this.listOnly && this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
			this.clearListeners();
		};
	};
	
	onResize (e){
		this.blocker.x = this.blocker.y = 0;	
		this.blocker.width = Window.width;
		this.blocker.height = Window.height;
		this.list.x = this.button.coordinates.x;
				
		this.list.y = this.button.coordinates.y + this.button.coordinates.height - this.scrollField.scrollY;
		this.list.width = this.button.coordinates.width;
		this.list.style.height = "auto";		
		if(this.list.y + this.list.coordinates.height > Window.height){
			if(this.button.coordinates.y - this.scrollField.scrollY > Window.height/2){				
				if(this.list.coordinates.height > this.button.coordinates.y - this.scrollField.scrollY - 25){
					this.list.height = this.button.coordinates.y - this.scrollField.scrollY - 25;
				};
				this.list.y = this.button.coordinates.y - this.list.coordinates.height - this.scrollField.scrollY +1;
			}else{
				this.list.height = Window.height - this.button.coordinates.y - this.button.coordinates.height+this.scrollField.scrollY - 25 + 1;
			};
		};		
	};
};

class Button extends Anchor{
	
	constructor(){
		super();
		this.addClass("Button");
	
		this._active = false;
		this._enabled = true;
		this.addListener(MouseEvent.CLICK,this.onClick,this);
	};
	
	onClick (e){
		if(this.active == true || this.enabled == false){
			return false;
		};
	};
	
	set enabled (target){
		this._enabled = target;
		if(_active){
			this.addClass("Button-disabled");
		}else{
			this.removeClass("Button-disabled");
		};
	};
	
	get enabled (){
		return this._enabled;
	};
		
	set active (target){
		this._active = target;
		if(this._active){
			this.addClass("Button-active");
		}else{
			this.removeClass("Button-active");
		};
	};
	
	get active (){
		return this._active;
	};
};



class Switch extends Button{
	
	constructor(){
		super();
		this.addClass("Switch");
	
		this._value = false;
		this._enabled = true;
	};
	
	onClick (e){
		if(this.enabled){
			if(this._value){
				this.value = false;
			}else{
				this.value = true;
			};
		};
	};
	
	get enabled (){ return this._enabled; };
	set enabled (target){
		this._enabled = target;
		if(target){	
			this.opacity = 1;	
		}else{
			this.opacity = 0.3;
		};
	};
	
	set value (target){
		if(target != this._value){
			this._value = target;
			this.dispatch(new Event(Event.CHANGE,this));
			if(this._value){
				this.addClass("Switch-active");
			}else{
				this.removeClass("Switch-active");
			};
		};
	};
	
	get value (){
		return this._value;
	};
};

class StandardInput extends Div{
	
	constructor(password){
		super();
		this.addClass("StandardInput");

		this.label;
		this.input;
		this.isPassword = password;
		this._enabled = true;
		
		this._error;
		this.error;
		this.oldError;
		
		this.buttons = [];
	
		if(this.isPassword){
			this.input = new Password();
		}else{
			this.input = new Input();
		};
		this.input.addListener(InputEvent.CHANGE,this.onChange,this);
		this.addChild(this.input);
	};
	
	addButton (target){
		var btn = new Button();
		btn.text = target;
		this.addChild(btn);
		this.buttons.push(btn);
		this.input.width = this.input.width - btn.width;	
		
		return btn;
	};
	
	onChange (e){
		this.dispatch(new InputEvent(InputEvent.CHANGE,e.target));
		if(this.error && this.error != ""){
			this.error = "";
		};
	};
	
	set enabled (target){
		this._enabled = target;
		if(!this._enabled){
			this.input.obj.disabled = "true";
		}else{
			this.input.obj.disabled = "false";
		};
	};
	
	get enabled (){
		return this._enabled;
	};
	
	get value (){
		return this.input.value;
	};
	
	set value (target){
		this.input.value = target;
	};
	
	get text (){
		return this.label.text;
	};
	
	set text (target){
		if(!this.label){
			this.label = new Label();
			this.addChild(this.label);
			this.addChild(this.input);
		};
		
		this.label.text = target;
	};
	
	set error (target){
		if(this._error != target){
			this._error = target;
			if(!this.errorDisplay){
				this.errorDisplay = new Div();
				this.errorDisplay.addClass("error");
				this.addChild(this.errorDisplay);
				TweenLite.to(this.errorDisplay.obj,0.3,{opacity:0.75});	
			};
			if(target){
				this.errorDisplay.text = target;
				if(this.buttons.length == 0){	
					this.errorDisplay.x = this.input.width + this.input.coordinates.x - 10;
				}else{
					this.errorDisplay.x = this.buttons[this.buttons.length-1].width + this.buttons[this.buttons.length-1].coordinates.x - 10;
				};
				this.errorDisplay.y = this.input.coordinates.y + this.input.coordinates.height/2 - this.errorDisplay.height/2 ;	
				
			};
			if(target == "" || target == false || !target){
				if(this.errorDisplay){				
					setTimeout(this.onFadeOutError.bind(this),1);
				};
			};
		};
	};

	get error (){
		return this._error;
	};
	
	onFadeOutError (e){
		if(this._error == "" || this._error == false || !this._error){
			this.oldError = this.errorDisplay;
			this.error = null;
			TweenLite.to(this.oldError.obj,0.3,{opacity:0,onComplete:this.onErrorGone.bind(this)});	
		};
	};
	
	onErrorGone (e){
		if(this.oldError && this.oldError.text != ""){
			this.removeChild(this.oldError);
			this.oldError.text = "";
			this.oldError = null;
		};
	};
	
	select (){
		this.input.obj.select();
	};
	
	focus (){
		this.input.obj.focus();
	};
	
	blur (){
		this.input.obj.blur();
	};	
};


class Modal extends Div{
	
	constructor(){
		super();
		this.addClass("Modal");
		this.top = false;
	
		Body.addChild(this);
		
		this.opacity = 0;
		TweenLite.to(this.obj,0.5,{opacity:1});
		
		this._content = new Div();
		this._content.addClass("content");
		this.addChild(this._content);
		
		this.p = new Paragraph();
		this._content.addChild(this.p);
		
		this.onResize(null);
		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
		Window.addListener(DOMEvent.SCROLL,this.onResize,this);
	};
	
	get content (){
		return this._content;	
	};
	
	addButton (text){
		var btn = new Button();
		btn.text = text;
		this.content.addChild(btn);
		btn.addListener(MouseEvent.CLICK,this.shutDown,this);
		this.onResize(null);
		return btn;
	};
	
	onResize (e){
		this.width = Window.width;
		this.height = Window.height;
		this.x = 0;
		this.y = Window.scrollY;
		this.content.x = this.width/2 - this.content.width/2;
		if(!this.top){
			this.content.y = this.height/2 - this.content.obj.offsetHeight/2;
		}else{
			this.content.y = 40;
		};
	};
	
	get text (){
		return this.p.text;
	};
	
	set text (target){
		this.p.text = target;
	};
	
	shutDown (e){
		TweenLite.to(this.obj,0.5,{opacity:0,onComplete:this.onShutDown.bind(this)});
	};
	
	onShutDown (e){
		if(this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
		};
	};
};


class SlugEditor extends Div{
	
	constructor(app,page){
		super();
		this.addClass("SlugEditor");

		this._valid = true;
		this.appId = app;
		this.pageId = page;
		this.count = 0;
		this.launch;
	
		this.input = new StandardInput();
		this.input.text = "Slug";	this.addChild(this.input);
		
		setTimeout(this.onDisplay.bind(this),1);
		
		this.input.addListener(InputEvent.CHANGE,this.onChange,this);
		this.onChange(null);
	};
	
	onDisplay (e){
		this.launch = this.input.addButton('<i class="fa fa-link"></i>');
		this.launch.addListener(MouseEvent.CLICK,this.onLaunch,this);
	};
	
	onLaunch (e){
		window.open("/"+this.value,"_blank");
	};
	
	set enabled (target){
		this.input.enabled = target;
	};
	
	get enabled (){
		return this.input.enabled;
	};
	
	onChange (e){
		if(!this.count){
			Window.addListener(WindowEvent.PULSE,this.onPulse,this);
		};
		this.count = 100;
		this._valid = false;		
		if(e){
			this.dispatch(new Event(Event.CHANGE,this));
		};
	};
	
	onPulse (e){
		this.count --;
		if(this.count == 0){
			Window.removeListener(WindowEvent.PULSE,this.onPulse);
			this.validate();
		};
	};
	
	validate (){
		this.input.error = "checking...";
		var ac = new Ajax(API);
		ac.addListener(AjaxEvent.COMPLETE,this.onValidate,this);
		
		var c = {method:"Application.validateSlug",slug:this.input.value};
		if(this.appId && !this.pageId){
			c.app = this.appId;
		};
		if(this.pageId){
			c.page = this.pageId;
		};
		
		ac.send(c);
	};
	
	onValidate (e){
		if(e.data.data){
			this._valid = true;
			this.input.error = "";
		}else{
			if(e.data.errors[0] == "slug_taken"){
				this.input.error = "You already are using this slug.";
			}else if(e.data.errors[0] == "invalid_slug"){
				this.input.error = "Sorry, this slug is invalid";
			}else if(e.data.errors[0] == "reserved_slug"){
				this.input.error = "This slug is reserved by the system.";
			};
		};
	};
	
	get value (){
		return this.input.value;
	};
	
	set value (target){
		if(this.input.value != target){
			this.onChange(null);
			this.input.value = target;
		};
	};
	
	get valid (){		
		return this._valid;
	};
};




class LightBox extends Div{
	
	constructor(url){
		super();
		this.addClass("LightBox");
	
		this.src = url;
		this.img;
		Body.addChild(this);
		
		this.opacity = 0;
		TweenLite.to(this.obj,0.5,{opacity:1});		
		
		this.onResize(null);
		Window.addListener(WindowEvent.RESIZE,this.onResize,this);
		Window.addListener(DOMEvent.SCROLL,this.onResize,this);
		
		this.image = new Image();
		this.image.onload = this.onLoad.bind(this);
		this.image.src = this.src;
		this.addListener(MouseEvent.CLICK,this.shutDown,this);
	};
	
	onLoad (e){
		this.img = new Img();
		this.img.src = this.image.src;
		this.addChild(this.img);
		this.onResize(null);
	};
	
	onResize (e){
		this.width = Window.width;
		this.height = Window.height;
		this.x = 0;
		this.y = Window.scrollY;
		if(this.img){
			var scale = 1;
			if(this.image.width > (Window.width - 100)){
				scale = (Window.width - 100)/this.image.width; 
			};
			if(image.height*scale > (Window.height - 100)){
				scale = (Window.height - 100)/this.image.height; 
			};
			this.img.width = this.image.width * scale;
			this.img.height = this.image.height *scale;			
			
			this.img.x = this.width/2 - this.img.width/2;
			this.img.y = this.height/2 - this.img.height/2;
		};
	};
	
	shutDown (e){
		TweenLite.to(this.obj,0.5,{opacity:0,onComplete:this.onShutDown.bind(this)});
	};
	
	onShutDown (e){
		if(this.obj.parentNode){
			this.obj.parentNode.removeChild(this.obj);
		};
	};
};

