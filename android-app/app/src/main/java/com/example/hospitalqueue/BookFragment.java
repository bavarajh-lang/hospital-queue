package com.example.hospitalqueue;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

import com.google.android.material.textfield.MaterialAutoCompleteTextView;

public class BookFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        return inflater.inflate(R.layout.fragment_book, container, false);
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        setupDropdown(view, R.id.hospital_dropdown, R.array.demo_hospitals);
        setupDropdown(view, R.id.department_dropdown, R.array.demo_departments);
        setupDropdown(view, R.id.doctor_dropdown, R.array.demo_doctors);

        view.findViewById(R.id.confirm_booking_button).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).openTab(R.id.navigation_queue);
            }
        });
    }

    private void setupDropdown(@NonNull View view, int viewId, int dataArrayId) {
        MaterialAutoCompleteTextView dropdown =
                (MaterialAutoCompleteTextView) view.findViewById(viewId);
        ArrayAdapter<CharSequence> adapter = ArrayAdapter.createFromResource(
                requireContext(), dataArrayId, android.R.layout.simple_dropdown_item_1line);
        dropdown.setAdapter(adapter);
    }
}
