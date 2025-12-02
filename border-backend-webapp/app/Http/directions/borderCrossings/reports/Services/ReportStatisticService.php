<?php

namespace App\Http\directions\borderCrossings\reports\Services;

use App\Http\directions\borderCrossings\CarsQueue\Services\CarsQueueServices;
use DateTime;
use DateTimeZone;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Mockery\Exception;

class ReportStatisticService
{
    private CarsQueueServices $carsQueueServices;

    /**
     * @param CarsQueueServices $carsQueueServices
     */
    public function __construct(CarsQueueServices $carsQueueServices)
    {
        $this->carsQueueServices = $carsQueueServices;
    }

    public function sovetskPanemueStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        return $this->tryCatchProcess($report, $exitTime, $difference);
    }

    public function chernyshevskoeKybartaiStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        return $this->tryCatchProcess($report, $exitTime, $difference);
    }

    public function verkhniLarsDaryaliStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        return $this->tryCatchProcess($report, $exitTime, $difference);
    }

    public function kamenilogMedininkaiStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        if (!$report["is_flipped_direction"]) {

            try {
                if ($report["transport_id"] == 2) {

                    $data = Cache::get("kameni_log");

                    if ($data == null) throw new \Exception("Data kamenilog is null");

                    $cache = explode(' ', $data->getTime());

                    if (($cache[0] == "0" && $cache[2] == "0") || $report["transport_id"] !== 2) throw new \Exception("Data benyakoni is 0:0");

                } else {
                    throw new \Exception("Not Flipped Bus kameni_log");
                }

                Log::info("We do not take into account the waiting area");

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {
                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);
            }

        } else {

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        throw new \Exception("Not have data carsQueue kameni_log");
                    }

                } else {
                    throw new \Exception("Not Flipped Bus kameni_log");
                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);

            }

        }
    }

    public function benyakoniSalcanincaiStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        if (!$report["is_flipped_direction"]) {

            try {
                if ($report["transport_id"] == 2) {

                    $data = Cache::get("benyakoni");

                    if ($data == null) throw new \Exception("Data benyakoni is null");

                    $cache = explode(' ', $data->getTime());

                    if (($cache[0] == "0" && $cache[2] == "0") || $report["transport_id"] !== 2) throw new \Exception("Data benyakoni is 0:0");

                } else {
                    throw new \Exception("Not Flipped Bus");
                }

                Log::info("We do not take into account the waiting area");

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {
                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);
            }

        } else {

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        throw new \Exception("Not have data carsQueue benyakoni");
                    }

                } else {
                    throw new \Exception("Not Flipped Bus benyakoni");
                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);

            }

        }
    }

    public function mamonovoGrzechotkiStatistic($report)
    {

        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        // not flipped direction
        if (!$report["is_flipped_direction"]) {

            try {
                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCount"];

                    if ($carsQueue == "Нет данных") {
                        throw new \Exception("Not have data for carsQueue Mamonovo");
                    }

                } else {
                    throw new \Exception("Not Flipped Bus");
                }

                Log::info("We do not take into account the waiting area");

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {
                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);
            }

        } else {

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        throw new \Exception("Not have data for carsQueue Mamonovo");
                    }

                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);

            }

        }

    }

    public function bagratBezledyStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        // not flipped direction
        if (!$report["is_flipped_direction"]) {

            try {

                try {
                    if ($report["transport_id"] == 2) {

                        $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCount"];

                        if ($carsQueue == "Нет данных") {
                            throw new \Exception("Not have data for carsQueue bagrat");
                        }

                    } else {
                        throw new \Exception("Not Flipped Bus");
                    }

                    Log::info("We do not take into account the waiting area");

                    return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

                } catch (\Exception $exception) {
                    Log::error($exception->getMessage());

                    return $this->tryCatchProcess($report, $exitTime, $difference);
                }

            } catch (\Exception $exception) {
                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);
            }

        } else {

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {
                        throw new \Exception("Not have data for carsQueue bagrat");
                    }

                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);

            }

        }
    }


    // Брест - Тересполь направление
    public function brestTerespolStatistic($report)
    {
        $entryTime = new DateTime($report["checkpoint_entry"], new DateTimeZone('Europe/Minsk'));
        $exitTime = new DateTime($report["checkpoint_exit"], new DateTimeZone('Europe/Minsk'));

        $difference = $exitTime->diff($entryTime);

        // not flipped direction
        if (!$report["is_flipped_direction"]) {

            try {
                if ($report["transport_id"] == 2) {

                    $data = Cache::get("brest");

                    if ($data == null) throw new \Exception("Data brest is null");

                    $cache = explode(' ', $data->getTime());

                    if (($cache[0] == "0" && $cache[2] == "0") || $report["transport_id"] !== 2) throw new \Exception("Data brest is 0:0");

                } else {
                    throw new \Exception("Not Flipped Bus");
                }

//                Log::info("We do not take into account the waiting area");

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {
                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);
            }


        } else {

            $data = Cache::get("terespol");

            try {

                if ($report["transport_id"] == 2) {

                    $carsQueue = $this->carsQueueServices->getLastQueueByBorderCrossing($report["border_crossing_id"])["carCountReverse"];

                    if ($carsQueue == "Нет данных") {

                        if ($data == null || $data->getTimeAutoFormatString() == "") throw new \Exception("Data terespol car is null");

                        $polandTimeCar = explode(':', $data->getTimeAutoFormatString());

                        if ($polandTimeCar[0] == "0" && $polandTimeCar[1] == "0") throw new \Exception("Data terespol car is 0:0");

                    }

                } else {

                    if ($data == null || $data->getTimeBusFormatString() == "") throw new \Exception("Data terespol bus is null");

                    $polandTimeBus = explode(':', $data->getTimeBusFormatString());

                    if ($polandTimeBus[0] == "0" && $polandTimeBus[1] == "0") throw new \Exception("Data terespol bus is 0:0");

                }

                return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

            } catch (\Exception $exception) {

                Log::error($exception->getMessage());

                return $this->tryCatchProcess($report, $exitTime, $difference);

            }



        }
    }

    private function tryCatchProcess($report, $exitTime, $difference)
    {
        if (!is_null($report["time_enter_waiting_area"])) {
            $enterWaitingAreaTime = new DateTime($report["time_enter_waiting_area"], new DateTimeZone('Europe/Minsk'));
            $difference = $exitTime->diff($enterWaitingAreaTime);
        }

        if (!is_null($report["checkpoint_queue"])) {
            $queueTime = new DateTime($report["checkpoint_queue"], new DateTimeZone('Europe/Minsk'));
            $difference = $exitTime->diff($queueTime);
        }

        return ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;
    }


}
