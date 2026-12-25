/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Interface.java to edit this template
 */
package com.themotory.vehicleservice.repository;
import com.themotory.vehicleservice.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;



/**
 *
 * @author hp
 */
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

}
