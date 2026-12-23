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
$('.toggle-button').on('click', function(eve) {
    slideout.toggle();
    //opened with keyboard or screen reader (no mouse or touch, so detail is 0): continue in the menu, it comes
    //before the button in the page. Wait until it is open, otherwise screen readers jump back to the button
    if (eve.originalEvent && eve.originalEvent.detail === 0 && slideout.isOpen()) {
        slideout.once('open', function() {
            if (slideout.isOpen()) $('#menu a').first().trigger('focus');
        });
    }
});

//make the toggle button (a div) usable with keyboard and screen reader
$('div.toggle-button')
    .attr({ 'role': 'button', 'tabindex': '0', 'aria-label': 'Menu', 'aria-expanded': 'false' })
    .on('keydown', function(eve) {
        if (eve.key !== 'Enter' && eve.key !== ' ') return;
        eve.preventDefault();
        this.click();
    });

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && slideout.isOpen()) {
        slideout.close();
        $('.toggle-button').first().trigger('focus');
    }
});
