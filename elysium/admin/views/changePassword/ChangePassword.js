
class ChangePassword extends View{
	
	constructor(){
		super();
		this.addClass("ChangePassword");

		var header = new Header(1);
		header.text = "Change Password";
		this.add(header);
		
		this.oldPass = new StandardInput(true);
		this.oldPass.text = "Current Password";
		this.add(this.oldPass);	
		
		this.newPass = new StandardInput(true);
		this.newPass.text = "New Password";
		this.add(this.newPass);
		
		this.newPassConfirm = new StandardInput(true);
		this.newPassConfirm.text = "Confirm Password";
		this.add(this.newPassConfirm);
		
		var btn = new Button();
		btn.text = "Save";
		this.add(btn);
		btn.addListener(MouseEvent.CLICK,this.onSubmit,this);
		Window.addListener(KeyboardEvent.UP,this.onKey,this);
		this.oldPass.focus(); 
	};
	
	onSubmit(){
		this.save();
	};
	
	onKey(e){
		if(!this.obj.parentNode){
			Window.removeListener(KeyboardEvent.UP,this.onKey,this);
		}else{
			if(e.code == 13){
				this.save();
			};
		};
	};
	
	save(e){		
		if(this.newPass.value != this.newPassConfirm.value){
			this.newPass.error = "Eek! Your new passwords do not match.";
			this.newPass.focus();
			this.newPass.select();
		}else if(this.newPass.value == ""){
			this.newPass.error = "You can't have an empty password!";
			this.newPass.focus();
			this.newPass.select();
		}else{
			Window.removeListener(KeyboardEvent.UP,this.onKey);
			var ac = new Ajax(API);
			ac.addListener(AjaxEvent.COMPLETE,this.onSave,this);
			ac.send({method:"User.changePassword",old_password:this.oldPass.value,password:this.newPass.value});
			admin.addLoading();
		};
	};
	
	onSave(e){
		admin.removeLoading();
		if(e.data && e.data.data){
			Conductor.launch(["home"]);
			let modal = new Modal();
			modal.text = "Your password has been successfully changed";
			modal.addButton("Ok");
		}else{
			Window.addListener(KeyboardEvent.UP,this.onKey,this);
			this.oldPass.error = "Hmm, looks like the current password you entered is wrong.";			
			this.oldPass.focus();
			this.oldPass.select();
		};
	};	
};