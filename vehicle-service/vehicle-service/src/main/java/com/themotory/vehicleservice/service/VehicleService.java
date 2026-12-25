package com.themotory.vehicleservice.service;

import com.themotory.vehicleservice.entity.Vehicle;
import com.themotory.vehicleservice.repository.VehicleRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleService(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    // Create a new vehicle with up to three images
    public Vehicle createVehicle(Vehicle vehicle) {
        return vehicleRepository.save(vehicle);
    }

    // Get all vehicles
    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }

    // Get vehicle by ID
    public Optional<Vehicle> getVehicleById(Long id) {
        return vehicleRepository.findById(id);
    }

    // Update vehicle including all images
    public Optional<Vehicle> updateVehicle(Long id, Vehicle updatedVehicle) {

        return vehicleRepository.findById(id).map(vehicle -> {

            vehicle.setBrand(updatedVehicle.getBrand());
            vehicle.setModel(updatedVehicle.getModel());
            vehicle.setCategory(updatedVehicle.getCategory());
            vehicle.setDailyPrice(updatedVehicle.getDailyPrice());
            vehicle.setStatus(updatedVehicle.getStatus());

            if (updatedVehicle.getImageData() != null
                    && !updatedVehicle.getImageData().isBlank()) {

                vehicle.setImageData(updatedVehicle.getImageData());
            }

            if (updatedVehicle.getImageData2() != null
                    && !updatedVehicle.getImageData2().isBlank()) {

                vehicle.setImageData2(updatedVehicle.getImageData2());
            }

            if (updatedVehicle.getImageData3() != null
                    && !updatedVehicle.getImageData3().isBlank()) {

                vehicle.setImageData3(updatedVehicle.getImageData3());
            }

            return vehicleRepository.save(vehicle);
        });
    }

    // Delete vehicle
    public boolean deleteVehicle(Long id) {

        if (!vehicleRepository.existsById(id)) {
            return false;
        }

        vehicleRepository.deleteById(id);
        return true;
    }
}