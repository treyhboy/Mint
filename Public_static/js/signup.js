$(function() {
    const fname = $('#fname');
    const lname = $('#lname');
    const mob = $('#mobile');
    const em = $('#email');
    const pass = $('#pass');
    const submit = $('#create-account');
    const container = $('#signup-container');

    // Auto-scroll to the signup form on page load
    if (container.length) {
        $('html, body').animate({ scrollTop: container.offset().top - 20 }, 400);
    }
    submit.click(function() {
        const payload = {
            firstname: fname.val(),
            lastname: lname.val(),
            mobile: mob.val(),
            email: (em.val() || '').trim().toLowerCase(),
            password: pass.val(),
        };
        if (!payload.firstname || !payload.lastname || !payload.mobile || !payload.email || !payload.password) {
            alert('All fields are required');
            return;
        }
        if (!/.+@.+\..+/.test(payload.email)) {
            alert('Please enter a valid email');
            return;
        }
        if ((payload.password || '').length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        $.ajax({
            url: '/signup',
            method: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify(payload),
            success: function(data) {
                if (data && data.token) {
                    sessionStorage.setItem('authToken', data.token);
                    sessionStorage.setItem('name', (fname.val() + ' ' + lname.val()).trim());
                    window.location.href = 'http://localhost:3100/';
                }
            },
            error: function(xhr) {
                var msg = (xhr.responseJSON && xhr.responseJSON.message) || 'Signup failed';
                alert(msg);
            }
        });
    });
    $('input').on('focus', function(e) {
        $(e.currentTarget)
            .siblings('label')
            .addClass('active');
    });
    $('input').on('input focusout', function(e) {
        if ($(e.currentTarget).prop('value').length > 0) {
            $(e.currentTarget)
                .siblings('label')
                .addClass('active');
        } else {
            $(e.currentTarget)
                .siblings('label')
                .removeClass('active');
        }
    });
});
