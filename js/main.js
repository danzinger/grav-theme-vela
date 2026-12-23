//initialize metismenu
$("#metismenu").metisMenu();

//initialize slideout
var slideout = new Slideout({
    'panel': document.getElementById('panel'),
    'menu': document.getElementById('menu'),
    'padding': 320,
    'tolerance': 70
});

//for closing menu on page click
function close(eve) {
    eve.preventDefault();
    slideout.close();
}

//make the hamburger animation correct when using touch events and add classes based on context
slideout
    .on('beforeopen', function() { 
        this.panel.classList.add('panel-open');
        $(".hamburger").toggleClass("is-active");
        $('.toggle-button').attr('aria-expanded', 'true');
        $(".header-hamburger").toggleClass("fixed-open");
    })
    .on('open', function() {
        this.panel.addEventListener('click', close);
    })
    .on('beforeclose', function() {
        this.panel.classList.remove('panel-open');
        this.panel.removeEventListener('click', close);
        $(".hamburger").removeClass("is-active");
        $('.toggle-button').attr('aria-expanded', 'false');
        $(".header-hamburger").removeClass("fixed-open");
    });

// Toggle button
$('.toggle-button').on('click', function() {
    slideout.toggle();
});

//make the toggle button (a div) usable with keyboard and screen reader
$('div.toggle-button')
    .attr({ 'role': 'button', 'tabindex': '0', 'aria-label': 'Menu', 'aria-expanded': 'false' })
    .on('keydown', function(eve) {
        if (eve.key !== 'Enter' && eve.key !== ' ') return;
        eve.preventDefault();
        slideout.toggle();
        //the menu comes before the button in the page, so continue there
        if (slideout.isOpen()) $('#menu a').first().trigger('focus');
    });

//Uncomment to have the menu opend on page load. For developing...
// $( document ).ready(function() {  
//    slideout.toggle();
// }); 
