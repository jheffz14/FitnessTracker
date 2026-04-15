<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    // Get all users
   public function index(Request $request)
{
    $query = User::query();

    // Search
    if ($request->has('search') && $request->search !== '') {
        $query->where(function($q) use ($request) {
            $q->where('name', 'ilike', '%' . $request->search . '%')
              ->orWhere('email', 'ilike', '%' . $request->search . '%');
        });
    }

    // Paginate
    $users = $query->select('id', 'name', 'email', 'role')
                   ->paginate(5);

    return response()->json($users);
}

    // Update user role
    public function updateRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|in:admin,user'
        ]);

        $user = User::findOrFail($id);
        $user->role = $request->role;
        $user->save();

        return response()->json(['message' => 'Role updated successfully.']);
    }

    // Delete user
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'User deleted successfully.']);
    }
}
