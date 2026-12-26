package com.example.hospitalqueue;

import android.os.Bundle;
import android.util.Patterns;
import android.widget.ArrayAdapter;
import android.widget.CheckBox;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.android.material.textfield.MaterialAutoCompleteTextView;
import com.google.android.material.textfield.TextInputLayout;

public class RegisterActivity extends AppCompatActivity {
    private TextInputLayout nameLayout;
    private TextInputLayout emailLayout;
    private TextInputLayout mobileLayout;
    private TextInputLayout languageLayout;
    private TextInputLayout passwordLayout;
    private TextInputLayout confirmLayout;
    private CheckBox consentCheck;
    private TextView consentError;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.enableEdgeToEdge(getWindow());
        setContentView(R.layout.activity_register);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.register_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        nameLayout = findViewById(R.id.register_name_layout);
        emailLayout = findViewById(R.id.register_email_layout);
        mobileLayout = findViewById(R.id.register_mobile_layout);
        languageLayout = findViewById(R.id.register_language_layout);
        passwordLayout = findViewById(R.id.register_password_layout);
        confirmLayout = findViewById(R.id.register_confirm_layout);
        consentCheck = findViewById(R.id.privacy_consent);
        consentError = findViewById(R.id.privacy_consent_error);

        MaterialAutoCompleteTextView languageDropdown =
                (MaterialAutoCompleteTextView) findViewById(R.id.register_language_dropdown);
        ArrayAdapter<CharSequence> languageAdapter = ArrayAdapter.createFromResource(
                this, R.array.languages, android.R.layout.simple_dropdown_item_1line);
        languageDropdown.setAdapter(languageAdapter);

        findViewById(R.id.register_button).setOnClickListener(v -> register());
    }

    private void register() {
        clearErrors();
        boolean valid = true;

        String name = textFrom(nameLayout);
        String email = textFrom(emailLayout).trim();
        String mobile = textFrom(mobileLayout).trim();
        String language = textFrom(languageLayout).trim();
        String password = textFrom(passwordLayout);
        String confirm = textFrom(confirmLayout);

        valid &= requireField(nameLayout, name);
        if (email.isEmpty()) {
            emailLayout.setError(getString(R.string.required_error));
            valid = false;
        } else if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            emailLayout.setError(getString(R.string.email_error));
            valid = false;
        }
        valid &= requireField(mobileLayout, mobile);
        if (!mobile.isEmpty() && !mobile.matches("^(07[0-9]{8}|\\+947[0-9]{8})$")) {
            mobileLayout.setError(getString(R.string.mobile_error));
            valid = false;
        }
        valid &= requireField(languageLayout, language);
        if (password.isEmpty()) {
            passwordLayout.setError(getString(R.string.required_error));
            valid = false;
        } else if (!isValidPassword(password)) {
            passwordLayout.setError(getString(R.string.password_error));
            valid = false;
        }
        if (confirm.isEmpty()) {
            confirmLayout.setError(getString(R.string.required_error));
            valid = false;
        } else if (!password.equals(confirm)) {
            confirmLayout.setError(getString(R.string.password_match_error));
            valid = false;
        }
        if (!consentCheck.isChecked()) {
            consentError.setText(R.string.consent_error);
            consentError.setVisibility(TextView.VISIBLE);
            valid = false;
        }
        if (!valid) {
            return;
        }

        getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE).edit()
                .putString("profile_name", name)
                .putString("profile_email", email)
                .putString("profile_phone", mobile)
                .putString("profile_language", language)
                .apply();

        Toast.makeText(this, R.string.register_success, Toast.LENGTH_SHORT).show();
        finish();
    }

    private String textFrom(TextInputLayout layout) {
        return layout.getEditText() == null ? "" : layout.getEditText().getText().toString();
    }

    private boolean requireField(TextInputLayout layout, String value) {
        if (value.trim().isEmpty()) {
            layout.setError(getString(R.string.required_error));
            return false;
        }
        return true;
    }

    private boolean isValidPassword(String password) {
        return password.length() >= 8
                && password.matches(".*[A-Za-z].*")
                && password.matches(".*[0-9].*");
    }

    private void clearErrors() {
        nameLayout.setError(null);
        emailLayout.setError(null);
        mobileLayout.setError(null);
        languageLayout.setError(null);
        passwordLayout.setError(null);
        confirmLayout.setError(null);
        consentError.setText("");
        consentError.setVisibility(TextView.GONE);
    }
}
