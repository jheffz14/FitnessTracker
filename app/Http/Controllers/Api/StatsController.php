<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Carbon\Carbon;



class StatsController extends Controller
{
private string $tz = 'Asia/Manila';

    // GET /api/stats/summary — everything in one call
    public function summary(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'daily'   => $this->getDailyStats($user),
            'weekly'  => $this->getWeeklyStats($user),
            'streak'  => $this->getStreak($user),
            'bmi'     => $this->getBMI($user),
            'weight'  => $this->getWeightProgress($user),
            'heart'   => $this->getHeartRateTrend($user),
            'tips'    => $this->getHealthTips($user),
        ]);
    }

    // GET /api/stats/daily
    public function daily(Request $request)
    {
        return response()->json($this->getDailyStats($request->user()));
    }

    // GET /api/stats/weekly
    public function weekly(Request $request)
    {
        return response()->json($this->getWeeklyStats($request->user()));
    }

    // GET /api/stats/monthly
   public function monthly(Request $request)
{
    $user  = $request->user();
    $today = Carbon::today($this->tz);

    $months = [];
    for ($i = 5; $i >= 0; $i--) {
        $month = $today->copy()->subMonths($i);
        $data  = $user->exerciseLogs()
            ->whereYear('exercise_date', $month->year)
            ->whereMonth('exercise_date', $month->month)
            ->selectRaw('
                COALESCE(SUM(steps), 0) as total_steps,
                COALESCE(SUM(calories_burned), 0) as total_calories,
                COALESCE(SUM(distance), 0) as total_distance,
                COALESCE(SUM(duration_minutes), 0) as total_active_minutes,
                COUNT(*) as days_logged
            ')
            ->first();

        $months[] = [
            'month'                => $month->format('M Y'),
            'total_steps'          => (int)($data->total_steps ?? 0),
            'total_calories'       => (int)($data->total_calories ?? 0),
            'total_distance'       => round($data->total_distance ?? 0, 2),
            'total_active_minutes' => (int)($data->total_active_minutes ?? 0),
            'days_logged'          => (int)($data->days_logged ?? 0),
        ];
    }

    return response()->json($months);
}

    // ─── Private calculation methods ──────────────────────────────

   private function getDailyStats($user)
{
    $today   = Carbon::today($this->tz);
    $profile = $user->profile;

    // Get today's exercise broken down by type
    $todayLogs = $user->exerciseLogs()
        ->whereDate('exercise_date', $today)
        ->get();

    $steps         = (int)$todayLogs->sum('steps');
    $calories      = (int)$todayLogs->sum('calories_burned');
    $distance      = round($todayLogs->sum('distance'), 2);
    $activeMinutes = (int)$todayLogs->sum('duration_minutes');

    // Types logged today
    $typesLogged = $todayLogs->pluck('type')->unique()->values()->toArray();

    // Per-type breakdown
    $breakdown = $todayLogs->groupBy('type')->map(function($logs, $type) {
        return [
            'type'             => $type,
            'duration_minutes' => (int)$logs->sum('duration_minutes'),
            'calories'         => (int)$logs->sum('calories_burned'),
            'distance'         => round($logs->sum('distance'), 2),
            'steps'            => (int)$logs->sum('steps'),
            'sessions'         => $logs->count(),
        ];
    })->values();

    $stepsGoal    = $profile->daily_steps_goal ?? 8000;
    $caloriesGoal = $profile->daily_calories_goal ?? 500;
    $activeGoal   = $profile->daily_active_minutes_goal ?? 30;

    return [
        'steps'               => $steps,
        'calories'            => $calories,
        'distance'            => $distance,
        'active_minutes'      => $activeMinutes,
        'steps_goal'          => $stepsGoal,
        'calories_goal'       => $caloriesGoal,
        'active_minutes_goal' => $activeGoal,
        'steps_pct'           => min(100, $stepsGoal > 0 ? round(($steps / $stepsGoal) * 100) : 0),
        'calories_pct'        => min(100, $caloriesGoal > 0 ? round(($calories / $caloriesGoal) * 100) : 0),
        'active_pct'          => min(100, $activeGoal > 0 ? round(($activeMinutes / $activeGoal) * 100) : 0),
        'steps_met'           => $steps >= $stepsGoal,
        'calories_met'        => $calories >= $caloriesGoal,
        'active_met'          => $activeMinutes >= $activeGoal,
        'types_logged'        => $typesLogged,
        'breakdown'           => $breakdown,
        'sessions_today'      => $todayLogs->count(),
    ];
}

    private function getWeeklyStats($user)
{
    $thisWeekStart = Carbon::now($this->tz)->startOfWeek();
    $lastWeekStart = Carbon::now($this->tz)->subWeek()->startOfWeek();
    $lastWeekEnd   = Carbon::now($this->tz)->subWeek()->endOfWeek();

    $thisWeek = $user->exerciseLogs()
        ->where('exercise_date', '>=', $thisWeekStart)
        ->selectRaw('
            COALESCE(SUM(steps), 0) as steps,
            COALESCE(SUM(calories_burned), 0) as calories,
            COALESCE(SUM(distance), 0) as distance,
            COUNT(*) as days
        ')
        ->first();

    $lastWeek = $user->exerciseLogs()
        ->whereBetween('exercise_date', [$lastWeekStart, $lastWeekEnd])
        ->selectRaw('
            COALESCE(SUM(steps), 0) as steps,
            COALESCE(SUM(calories_burned), 0) as calories,
            COALESCE(SUM(distance), 0) as distance,
            COUNT(*) as days
        ')
        ->first();

    $thisSteps = (int)($thisWeek->steps ?? 0);
    $lastSteps = (int)($lastWeek->steps ?? 0);

    // Daily breakdown for chart
    $dailyBreakdown = [];
    for ($i = 6; $i >= 0; $i--) {
        $day     = Carbon::now($this->tz)->subDays($i);
        $dayData = $user->exerciseLogs()
            ->whereDate('exercise_date', $day)
            ->selectRaw('
                COALESCE(SUM(steps), 0) as steps,
                COALESCE(SUM(calories_burned), 0) as calories,
                COALESCE(SUM(duration_minutes), 0) as duration_minutes
            ')
            ->first();

        $dailyBreakdown[] = [
            'day'              => $day->format('D'),
            'date'             => $day->format('M d'),
            'steps'            => (int)($dayData->steps ?? 0),
            'calories'         => (int)($dayData->calories ?? 0),
            'duration_minutes' => (int)($dayData->duration_minutes ?? 0),
        ];
    }

    return [
        'this_week' => [
            'steps'    => $thisSteps,
            'calories' => (int)($thisWeek->calories ?? 0),
            'distance' => round($thisWeek->distance ?? 0, 2),
            'days'     => (int)($thisWeek->days ?? 0),
        ],
        'last_week' => [
            'steps'    => $lastSteps,
            'calories' => (int)($lastWeek->calories ?? 0),
            'distance' => round($lastWeek->distance ?? 0, 2),
            'days'     => (int)($lastWeek->days ?? 0),
        ],
        'steps_change_pct' => $lastSteps > 0
            ? round((($thisSteps - $lastSteps) / $lastSteps) * 100)
            : 0,
        'daily_breakdown' => $dailyBreakdown,
    ];
}

    private function getStreak($user)
{
    $streak = 0;
    $day    = Carbon::today($this->tz);

    while (true) {
        $hasActivity = $user->exerciseLogs()
            ->whereDate('exercise_date', $day)
            ->exists();

        if (!$hasActivity) break;
        $streak++;
        $day->subDay();
    }

    return [
        'current_streak' => $streak,
        'message'        => $streak === 0
            ? 'Log an exercise today to start your streak!'
            : ($streak === 1
                ? '1 day streak — keep going!'
                : "{$streak} day streak — great work! 🔥"),
    ];
}

   private function getBMI($user)
    {
        $profile = $user->profile;

        if (!$profile || !$profile->height) {
            return ['bmi' => null, 'category' => null, 'message' => 'Add your weight and height in Profile to see BMI'];
        }

        // FIX: Added orderBy('id', 'desc') to ensure the absolute latest log is used
        $latestWeightLog = $user->weightLogs()
            ->orderBy('recorded_date', 'desc')
            ->orderBy('id', 'desc')
            ->first();

        $weight = $latestWeightLog?->weight ?? $profile->weight ?? null;

        if (!$weight) {
            return ['bmi' => null, 'category' => null, 'message' => 'Log your weight to see BMI'];
        }

        $heightM = $profile->height / 100;
        $bmi     = round($weight / ($heightM * $heightM), 1);

        $category = match(true) {
            $bmi < 18.5 => 'Underweight',
            $bmi < 25.0 => 'Normal weight',
            $bmi < 30.0 => 'Overweight',
            default     => 'Obese',
        };

        $color = match($category) {
            'Normal weight' => 'green',
            'Underweight'   => 'blue',
            'Overweight'    => 'orange',
            default         => 'red',
        };

        return [
            'bmi'           => $bmi,
            'category'      => $category,
            'color'         => $color,
            'weight_used'   => $weight,
            'weight_source' => $latestWeightLog ? 'weight_log' : 'profile',
            'message'       => "BMI {$bmi} — {$category}",
        ];
    }

    private function getWeightProgress($user)
{
    $logs = $user->weightLogs()
        ->orderBy('recorded_date', 'asc')
        ->get(['weight', 'recorded_date']);

    // If there are NO logs at all, return the empty state
    if ($logs->isEmpty()) {
        return [
            'logs'    => [],
            'change'  => null,
            'current' => null,
            'message' => 'Log your weight to start tracking',
        ];
    }

    $first  = $logs->first();
    $latest = $logs->last();

    // Calculate change only if we have 2+ logs, otherwise change is 0
    $change = $logs->count() >= 2 ? round($latest->weight - $first->weight, 2) : 0;

    return [
        'logs'          => $logs,
        'starting'      => $first->weight,
        'current'       => $latest->weight, // This ensures Dashboard always gets a value
        'change'        => $change,         // Changed from null to 0 for single logs
        'change_label'  => $change > 0 ? "+{$change} kg" : abs($change) . " kg",
        'direction'     => $change >= 0 ? 'up' : 'down',
        'message'       => $logs->count() < 2
                           ? "First log recorded! Log again later to see progress."
                           : "You've changed " . abs($change) . "kg since starting",
    ];
}

    private function getHeartRateTrend($user)
    {
        $recent = $user->heartRates()
            ->orderBy('recorded_at', 'desc')
            ->limit(10)
            ->get(['bpm', 'resting_bpm', 'recorded_at']);

        if ($recent->isEmpty()) {
            return ['trend' => null, 'message' => 'Log heart rate data to see trends'];
        }

        $avgBpm        = round($recent->avg('bpm'));
        $avgRestingBpm = round($recent->whereNotNull('resting_bpm')->avg('resting_bpm'));

        $zone = match(true) {
            $avgRestingBpm < 60  => ['label' => 'Athlete', 'color' => 'green'],
            $avgRestingBpm < 70  => ['label' => 'Excellent', 'color' => 'green'],
            $avgRestingBpm < 80  => ['label' => 'Good', 'color' => 'blue'],
            $avgRestingBpm < 90  => ['label' => 'Above average', 'color' => 'orange'],
            default              => ['label' => 'High — consider seeing a doctor', 'color' => 'red'],
        };

        return [
            'avg_bpm'         => $avgBpm,
            'avg_resting_bpm' => $avgRestingBpm ?: null,
            'zone'            => $zone,
            'recent'          => $recent,
            'message'         => $avgRestingBpm
                ? "Avg resting BPM: {$avgRestingBpm} — {$zone['label']}"
                : "Avg BPM: {$avgBpm}",
        ];
    }

    private function getHealthTips($user)
{
    $tips  = [];
    $today = Carbon::today($this->tz);

    $todayExercise = $user->exerciseLogs()
        ->whereDate('exercise_date', $today)
        ->selectRaw('COALESCE(SUM(steps), 0) as steps, COALESCE(SUM(duration_minutes), 0) as duration_minutes')
        ->first();

    $profile   = $user->profile;
    $stepsGoal = $profile->daily_steps_goal ?? 8000;

    if (!$todayExercise || $todayExercise->steps < $stepsGoal) {
        $tips[] = ['icon' => '👟', 'text' => "You haven't hit your step goal today. A short walk can help!"];
    }

    $workoutsThisWeek = $user->exerciseLogs()
        ->where('exercise_date', '>=', Carbon::now($this->tz)->startOfWeek())
        ->count();

    if ($workoutsThisWeek === 0) {
        $tips[] = ['icon' => '💪', 'text' => 'No exercise logged this week. Even 20 minutes makes a difference!'];
    } elseif ($workoutsThisWeek >= 3) {
        $tips[] = ['icon' => '🌟', 'text' => "{$workoutsThisWeek} sessions this week — excellent consistency!"];
    }

    $bmi = $this->getBMI($user);
    if ($bmi['bmi'] && $bmi['category'] === 'Overweight') {
        $tips[] = ['icon' => '🥗', 'text' => 'Your BMI suggests focusing on cardio and a balanced diet.'];
    }

    $latestHR = $user->heartRates()->latest('recorded_at')->first();
    if ($latestHR && $latestHR->resting_bpm > 80) {
        $tips[] = ['icon' => '❤️', 'text' => 'Your resting heart rate is elevated. Try deep breathing exercises.'];
    }

    if (empty($tips)) {
        $tips[] = ['icon' => '🏆', 'text' => 'You\'re doing great! Keep logging consistently.'];
    }

    return $tips;
}
}
