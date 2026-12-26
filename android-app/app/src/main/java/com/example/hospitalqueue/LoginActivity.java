package com.example.hospitalqueue;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.TextView;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.android.material.textfield.TextInputLayout;

public class LoginActivity extends AppCompatActivity {
    private TextInputLayout emailLayout;
    private TextInputLayout passwordLayout;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        SharedPreferences prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE);
        if (prefs.getBoolean(MainActivity.PREF_LOGGED_IN, false)) {
            startActivity(new Intent(this, MainActivity.class));
            finish();
            return;
        }

        WindowCompat.enableEdgeToEdge(getWindow());
        setContentView(R.layout.activity_login);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.login_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        emailLayout = findViewById(R.id.login_email_layout);
        passwordLayout = findViewById(R.id.login_password_layout);

        findViewById(R.id.login_button).setOnClickListener(v -> login());
        findViewById(R.id.create_account_link).setOnClickListener(v ->
                startActivity(new Intent(this, RegisterActivity.class)));
        findViewById(R.id.forgot_password_link).setOnClickListener(v ->
                new AlertDialog.Builder(this)
                        .setTitle(R.string.forgot_password_title)
                        .setMessage(R.string.forgot_password_dialog)
                        .setPositiveButton(R.string.dialog_ok, null)
                        .show());
    }

    private void login() {
        String email = emailLayout.getEditText() == null ? ""
                : emailLayout.getEditText().getText().toString().trim();
        String password = passwordLayout.getEditText() == null ? ""
                : passwordLayout.getEditText().getText().toString();

        emailLayout.setError(null);
        passwordLayout.setError(null);
        boolean valid = true;
        if (email.isEmpty()) {
            emailLayout.setError(getString(R.string.required_error));
            valid = false;
        } else if (!android.util.Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            emailLayout.setError(getString(R.string.email_error));
            valid = false;
        }
        if (password.isEmpty()) {
            passwordLayout.setError(getString(R.string.required_error));
            valid = false;
        }
        if (!valid) {
            return;
        }

        // TODO: Replace this fake demo login with the real authentication API.
        if ("demo@patient.lk".equalsIgnoreCase(email) && "Demo@1234".equals(password)) {
            SharedPreferences prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE);
            prefs.edit()
                    .putBoolean(MainActivity.PREF_LOGGED_IN, true)
                    .putString("profile_name", getString(R.string.demo_name))
                    .putString("profile_email", getString(R.string.demo_email))
                    .putString("profile_phone", getString(R.string.demo_phone))
                    .putString("profile_language", getString(R.string.language_english))
                    .apply();
            startActivity(new Intent(this, MainActivity.class));
            finish();
        } else {
            passwordLayout.setError(getString(R.string.login_error));
        }
    }
}
