
function Home(){ extend(View,this);
	
		var self = this;
		this.addClass("Home");
		
		var quotes = [
			{name:"John Barrymore",quote:"Happiness often sneaks in through a door you didn't know you left open."},
			{name:"Bette Midler",quote:"It’s the soul afraid of dying that never learns to live"},
			{name:"Yoda",quote:"Try not. Do, or do not. There is no try."},
			{name:"Albert Einstein",quote:"There are only two ways to live your life. One is as though nothing is a miracle. The other is as though everything is a miracle"},
			{name:"Elbert Hubbard",quote:"Do not take life too seriously. You will never get out of it alive"},
			{name:"Aristotle",quote:"It is the mark of an educated mind to be able to entertain a thought without accepting it"},
			{name:"Aristotle",quote:"There was never a genius without a tincture of madness"},
			{name:"Winston Churchill",quote:"Solitary trees, if they grow at all, grow strong"},
			{name:"Ghandi",quote:"Live as if you were to die tomorrow. Learn as if you were to live forever"},
			{name:"CS. Lewis",quote:"You don't have a soul. You are a soul. You have a body"},
			{name:"Mark Twain",quote:"You cannot depend on your eyes when your imagination is out of focus"},
			{name:"Saint Augustine",quote:"Since love grows within you, so beauty grows. For love is the beauty of the soul"},
			{name:"Yogi Desai",quote:"Imagination is the beginning of creation. You imagine what you desire, you will what you imagine, and at last, you create what you will"},
			{name:"George Bernard Shaw",quote:"Do everything with so much love in your heart that you would never want to do it any other way"},
			{name:"Albert Einstein",quote:"Creativity is contagious, pass it on"},
			{name:"Kevin Kruse",quote:"Life isn’t about getting and having, it’s about giving and being"},
			{name:"Christopher Columbus",quote:"You can never cross the ocean until you have the courage to lose sight of the shore"},
			{name:"Ralph Waldo Emerson",quote:"The only person you are destined to become is the person you decide to be"},
			{name:"Confucius",quote:"Everything has beauty, but not everyone can see"},
			{name:"Anne Frank",quote:"How wonderful it is that nobody need wait a single moment before starting to improve the world"},
			{name:"Maya Angelou",quote:"Life is not measured by the number of breaths we take, but by the moments that take our breath away"},
			{name:"Booker T. Washington",quote:"If you want to lift yourself up, lift up someone else"},
			{name:"Jamie Paolinetti",quote:"Limitations live only in our minds.  But if we use our imaginations, our possibilities become limitless"},
			{name:"Albert Einstein",quote:"A person who never made a mistake never tried anything new"},
			{name:"Maya Angelou",quote:"You can’t use up creativity.  The more you use, the more you have"},
			{name:"Steve Jobs",quote:"The only way to do great work is to love what you do"},
			{name:"Scott Adams",quote:"Creativity is allowing yourself to make mistakes. Art is knowing which ones to keep"},
			{name:"Erich Fromm",quote:"Creativity requires the courage to let go of certainties"},
			{name:"Edward de Bono",quote:"Creativity involves breaking out of established patterns in order to look at things in a different way"},
			{name:"Earl Nightingale",quote:"Creativity is a natural extension of your enthusiasm"},
			{name:"Helen Keller",quote:"Keep your face to the sunshine and you can never see the shadow"},
			{name:"John Muir",quote:"The power of imagination makes us infinite"},
			{name:"John Wooden",quote:"Make each day your masterpiece"},
			{name:"Elizabeth Barrett Browning",quote:"Light tomorrow with today"},
			{name:"Alan Kay",quote:"The best way to predict the future is to invent it"},
			{name:"Ralph Waldo Emerson",quote:"The creation of a thousand forests is in one acorn"},
			{name:"Thomas Jefferson",quote:"Do you want to know who you are? Don't ask. Act! Action will delineate and define you."},
			{name:"Ayn Rand",quote:"A creative man is motivated by the desire to achieve, not by the desire to beat others."}
			
		]
		 
		this.Home = function(){
			View.prototype.View.call(self);
			i = Math.round(Math.random() * (quotes.length-1));;
			
			var content = new Div();
			content.addClass("quote");
			self.add(content);
			
			var quote = new Header(1);
			quote.text = quotes[i].quote;
			content.addChild(quote);
			
			var name = new Header(2);
			name.text = quotes[i].name;
			content.addChild(name);
			
	
		};
		
		this.RESOLVE(Home);
	
};