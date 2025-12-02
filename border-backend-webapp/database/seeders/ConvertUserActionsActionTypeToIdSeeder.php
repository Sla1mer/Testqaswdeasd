<?php

namespace Database\Seeders;

use App\Http\directions\Entities\ActionTypeEnum;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ConvertUserActionsActionTypeToIdSeeder extends Seeder
{
    public function run(): void
    {
        // Получаем все записи
        $rows = DB::table('users_actions')
            ->select('id', 'action_type')
            ->get();

        foreach ($rows as $row) {
            $enum = ActionTypeEnum::fromLabel($row->action_type);

            if ($enum) {
                DB::table('users_actions')
                    ->where('id', $row->id)
                    ->update(['action_type' => $enum->value]);
            } else {
                // Можно залогировать, чтобы потом проверить
                $this->command->warn("Не найдено в enum: {$row->action_type}");
            }
        }

        $this->command->info('Все action_type заменены на ID.');
    }
}
