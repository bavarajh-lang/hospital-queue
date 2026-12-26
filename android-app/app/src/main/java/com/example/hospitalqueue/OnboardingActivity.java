package com.example.hospitalqueue;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.RecyclerView;
import androidx.viewpager2.widget.ViewPager2;

import com.google.android.material.button.MaterialButton;

public class OnboardingActivity extends AppCompatActivity {
    private ViewPager2 pager;
    private LinearLayout dots;
    private MaterialButton nextButton;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.enableEdgeToEdge(getWindow());
        setContentView(R.layout.activity_onboarding);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.onboarding_root), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        pager = findViewById(R.id.onboarding_pager);
        dots = findViewById(R.id.onboarding_dots);
        nextButton = findViewById(R.id.onboarding_next);
        pager.setAdapter(new SlideAdapter());

        findViewById(R.id.onboarding_skip).setOnClickListener(v -> finishOnboarding());
        nextButton.setOnClickListener(v -> {
            if (pager.getCurrentItem() < 2) {
                pager.setCurrentItem(pager.getCurrentItem() + 1, true);
            } else {
                finishOnboarding();
            }
        });

        pager.registerOnPageChangeCallback(new ViewPager2.OnPageChangeCallback() {
            @Override
            public void onPageSelected(int position) {
                updateDots(position);
                nextButton.setText(position == 2
                        ? R.string.onboarding_get_started
                        : R.string.onboarding_next);
            }
        });
        updateDots(0);
    }

    private void updateDots(int selected) {
        dots.removeAllViews();
        float density = getResources().getDisplayMetrics().density;
        for (int i = 0; i < 3; i++) {
            View dot = new View(this);
            int size = (int) (i == selected ? 18 * density : 8 * density);
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    size, (int) (8 * density));
            params.setMargins((int) (4 * density), 0, (int) (4 * density), 0);
            dot.setLayoutParams(params);
            dot.setBackgroundResource(i == selected
                    ? R.drawable.dot_selected
                    : R.drawable.dot_unselected);
            dots.addView(dot);
        }
    }

    private void finishOnboarding() {
        SharedPreferences prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE);
        prefs.edit().putBoolean(SplashActivity.PREF_ONBOARDING_DONE, true).apply();

        Intent intent;
        if (prefs.getBoolean(MainActivity.PREF_LOGGED_IN, false)) {
            intent = new Intent(this, MainActivity.class);
        } else {
            intent = new Intent(this, LoginActivity.class);
        }
        startActivity(intent);
        finish();
    }

    private static class SlideAdapter extends RecyclerView.Adapter<SlideViewHolder> {
        private final int[] titles = {R.string.onboarding_title_1,
                R.string.onboarding_title_2, R.string.onboarding_title_3};
        private final int[] texts = {R.string.onboarding_text_1,
                R.string.onboarding_text_2, R.string.onboarding_text_3};

        @NonNull
        @Override
        public SlideViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = LayoutInflater.from(parent.getContext())
                    .inflate(R.layout.item_onboarding_slide, parent, false);
            return new SlideViewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull SlideViewHolder holder, int position) {
            holder.title.setText(titles[position]);
            holder.text.setText(texts[position]);
        }

        @Override
        public int getItemCount() {
            return titles.length;
        }
    }

    private static class SlideViewHolder extends RecyclerView.ViewHolder {
        final TextView title;
        final TextView text;

        SlideViewHolder(@NonNull View itemView) {
            super(itemView);
            title = itemView.findViewById(R.id.onboarding_title);
            text = itemView.findViewById(R.id.onboarding_text);
        }
    }
}
