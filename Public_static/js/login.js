$(function () {
    const user = $('#user');
    const pass = $('#pass');
    const submit = $('#submit');
    submit.click(function (event) {
        event.preventDefault();
        $.ajax({
            url: '/login',
            method: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify({ email: (user.val() || '').trim().toLowerCase(), password: pass.val() }),
            success: function(data) {
                if (data && data.token) {
                    sessionStorage.setItem('authToken', data.token);
                    sessionStorage.setItem('name', data.username || user.val());
                    window.location.href = 'http://localhost:3100/';
                } else {
                    alert('Login failed');
                }
            },
            error: function(xhr) {
                var msg = (xhr.responseJSON && xhr.responseJSON.message) || 'Login failed';
                alert(msg);
            }
        });
    });
});

// Triggers on google sign in
function onSignIn(googleUser) {
    var profile = googleUser.getBasicProfile();
    console.log('ID: ' + profile.getId()); // Do not send to your backend! Use an ID token instead.
    console.log('ID: ' + googleUser.getAuthResponse().id_token);
    console.log('Name: ' + profile.getName());
    console.log('Image URL: ' + profile.getImageUrl());
    console.log('Email: ' + profile.getEmail()); // This is null if the 'email' scope is not present.
    $.get('/google', function (
        data
    ) {
        console.log('submit');
        if (data.status === 'found') {
            console.log('success');
            window.location.href = 'http://localhost:3100/';
            sessionStorage.setItem('name', data.name);
        } else {
            console.log('no success');
        }
    });
}
