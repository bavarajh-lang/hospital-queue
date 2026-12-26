package com.example.hospitalqueue;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.RadioGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

public class ProfileFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_profile, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        SharedPreferences prefs = requireContext().getSharedPreferences(
                MainActivity.PREFS_NAME, android.content.Context.MODE_PRIVATE);
        ((TextView) view.findViewById(R.id.profile_name)).setText(
                prefs.getString("profile_name", getString(R.string.demo_name)));
        ((TextView) view.findViewById(R.id.profile_email)).setText(
                prefs.getString("profile_email", getString(R.string.demo_email)));
        ((TextView) view.findViewById(R.id.profile_phone)).setText(
                prefs.getString("profile_phone", getString(R.string.demo_phone)));
        ((TextView) view.findViewById(R.id.profile_language)).setText(
                prefs.getString("profile_language", getString(R.string.language_english)));

        RadioGroup transportGroup = view.findViewById(R.id.transport_selector);
        String savedTransport = prefs.getString("transport_mode", getString(R.string.transport_walk));
        for (int i = 0; i < transportGroup.getChildCount(); i++) {
            android.widget.RadioButton button =
                    (android.widget.RadioButton) transportGroup.getChildAt(i);
            if (savedTransport.equals(button.getText().toString())) {
                transportGroup.check(button.getId());
            }
        }
        transportGroup.setOnCheckedChangeListener((group, checkedId) -> {
            android.widget.RadioButton selected = group.findViewById(checkedId);
            if (selected != null) {
                prefs.edit().putString("transport_mode", selected.getText().toString()).apply();
            }
        });

        view.findViewById(R.id.logout_button).setOnClickListener(v -> {
            prefs.edit().putBoolean(MainActivity.PREF_LOGGED_IN, false).apply();
            Intent intent = new Intent(requireContext(), LoginActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP
                    | Intent.FLAG_ACTIVITY_NEW_TASK
                    | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            requireActivity().finish();
        });
    }
}
